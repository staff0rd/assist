import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createWindowTiler } from "./createWindowTiler";
import {
	agentWindow,
	assistWindow,
	fakeDesktop,
	rect,
	userBrowser,
} from "./fakeDesktop";
import { openAgents } from "./openAgents";
import type { Desktop, Placement, TrackedWindow } from "./types";

function fakeWindows(start: Desktop) {
	let desktop = start;
	let saved: TrackedWindow[] = [];
	const placeWindows = vi.fn(
		async ({ moves, restores, raise, close }: Placement) => {
			const frames = new Map(moves.map(({ hwnd, to }) => [hwnd, to]));
			for (const { hwnd, outer } of restores) frames.set(hwnd, outer);
			desktop = {
				...desktop,
				windowsFrontToBack: desktop.windowsFrontToBack
					.filter(({ hwnd }) => hwnd !== close)
					.map((w) => {
						const frame = frames.get(w.hwnd);
						return frame
							? { ...w, maximized: false, visibleFrame: frame, outer: frame }
							: w;
					}),
			};
			return desktop.windowsFrontToBack
				.filter(({ hwnd }) => frames.has(hwnd) || hwnd === raise)
				.map(({ hwnd, visibleFrame }) => ({ hwnd, visibleFrame, ok: true }));
		},
	);
	const endedOwners = vi.fn(async (_: string[]) => new Set<string>());
	const readDesktop = vi.fn(async () => desktop);
	const startTiler = (makesRoomAgain = false) =>
		createWindowTiler({
			makesRoomAgain,
			readDesktop,
			placeWindows,
			endedOwners,
			tracked: { load: () => saved, save: (windows) => void (saved = windows) },
		});
	return {
		start: startTiler,
		readDesktop,
		endedOwners,
		placeWindows,
		saved: () => saved,
		track: (windows: TrackedWindow[]) => {
			saved = windows;
		},
		show: (next: Desktop) => {
			desktop = next;
		},
		close: (hwnd: string) => {
			desktop = {
				...desktop,
				openedHwnd: null,
				windowsFrontToBack: desktop.windowsFrontToBack.filter(
					(w) => w.hwnd !== hwnd,
				),
			};
		},
	};
}

const oneAgent = fakeDesktop(
	[agentWindow("agent1"), assistWindow, userBrowser],
	"agent1",
);

describe("createWindowTiler", () => {
	let windows: ReturnType<typeof fakeWindows>;
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(console, "log").mockImplementation(() => undefined);
		windows = fakeWindows(oneAgent);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("finds the opened window by its marker and remembers where each was left", async () => {
		await windows.start().opened("marked", "88-1");
		expect(windows.readDesktop).toHaveBeenCalledWith("marked");
		expect(windows.saved()).toMatchObject([
			{ hwnd: "user", placedFrame: rect(3840, 0, 1920, 2088) },
			{ hwnd: "agent1", placedFrame: rect(5760, 0, 1920, 2088) },
		]);
	});

	it("restores the user's browser after a restart of the web server", async () => {
		await windows.start().opened("marked", "88-1");
		const restarted = windows.start();
		windows.close("agent1");
		restarted.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(300);
		expect(windows.placeWindows.mock.lastCall?.[0].restores).toMatchObject([
			{ hwnd: "user", maximized: true, outer: userBrowser.outer },
		]);
		expect(windows.saved()).toEqual([]);
	});

	it("moves nothing when the window that closed had no tile", async () => {
		const tiler = windows.start();
		await tiler.opened("marked", "88-1");
		windows.placeWindows.mockClear();
		tiler.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(5_000);
		expect(windows.readDesktop).toHaveBeenCalledTimes(3);
		expect(windows.placeWindows).not.toHaveBeenCalled();
	});

	it("checks again for a window that is slow to close", async () => {
		const tiler = windows.start();
		await tiler.opened("marked", "88-1");
		tiler.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(300);
		windows.close("agent1");
		await vi.advanceTimersByTimeAsync(2_000);
		expect(windows.saved()).toEqual([]);
	});

	it("does not look at the desktop while it has no windows to keep", async () => {
		windows.start().mayHaveClosed();
		await vi.advanceTimersByTimeAsync(5_000);
		expect(windows.readDesktop).not.toHaveBeenCalled();
	});

	it("keeps the user's earlier place when placing times out, and does not take that for a move", async () => {
		const tiler = windows.start();
		const place = windows.placeWindows.getMockImplementation();
		windows.placeWindows.mockImplementationOnce(async (placement) => {
			await place?.(placement);
			throw new Error("timed out");
		});
		await expect(tiler.opened("marked", "88-1")).rejects.toThrow("timed out");
		windows.close("agent1");
		tiler.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(300);
		expect(windows.placeWindows.mock.lastCall?.[0].restores).toMatchObject([
			{ hwnd: "user", maximized: true },
		]);
	});

	it("keeps assist's earlier place when restoring it fails", async () => {
		const { windows: open, tracked } = openAgents(4);
		windows.show(fakeDesktop(open));
		windows.track(tracked);
		windows.close("agent4");
		windows.placeWindows.mockRejectedValueOnce(new Error("no powershell"));
		const tiler = windows.start();
		tiler.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(300);
		expect(windows.saved()).toContainEqual(
			expect.objectContaining({
				hwnd: "assist",
				earlier: expect.objectContaining({ maximized: true }),
				placedFrame: undefined,
			}),
		);
	});

	it("remembers when a session last used its window", async () => {
		const tiler = windows.start();
		await tiler.opened("marked", "88-1");
		vi.setSystemTime(Date.now() + 60_000);
		await tiler.used("88-1");
		await tiler.used("88-2");
		expect(windows.saved()).toMatchObject([
			{ hwnd: "user" },
			{ hwnd: "agent1", owner: "88-1", usedAt: Date.now() },
		]);
		expect(windows.saved()[0]).not.toHaveProperty("usedAt");
		expect(windows.placeWindows).toHaveBeenCalledOnce();
	});

	describe("with four tiles full and one session ended", () => {
		beforeEach(() => {
			const { windows: open, tracked } = openAgents(3);
			windows.track(tracked);
			windows.show(fakeDesktop([agentWindow("agent4"), ...open], "agent4"));
			windows.endedOwners.mockResolvedValue(new Set(["session2"]));
		});
		const hwnds = () => windows.saved().map(({ hwnd }) => hwnd);

		it("closes the ended session's window for the new one", async () => {
			await windows.start().opened("marked", "session4");
			expect(windows.endedOwners).toHaveBeenCalledWith([
				"session1",
				"session2",
				"session3",
			]);
			expect(windows.placeWindows.mock.lastCall?.[0].close).toBe("agent2");
			expect(hwnds()).toEqual(["user", "agent1", "agent4", "agent3"]);
		});

		it("logs a window that would not close, and keeps track of it", async () => {
			const place = windows.placeWindows.getMockImplementation();
			windows.placeWindows.mockImplementationOnce(async (placement) => [
				...((await place?.(placement)) ?? []),
				{ hwnd: "agent2", visibleFrame: rect(0, 0, 1, 1), ok: false },
			]);
			await windows.start().opened("marked", "session4");
			expect(console.log).toHaveBeenCalledWith(
				expect.stringContaining("agent2 did not close"),
			);
			expect(hwnds()).toContain("agent2");
		});
	});

	describe("making room for a prompt", () => {
		beforeEach(() => {
			const { windows: open, tracked } = openAgents(1, {
				startWith: [assistWindow],
				monitors: 1,
			});
			const widened = open.map((w) =>
				w.assist ? assistWindow : { ...w, monitorIndex: 0 },
			);
			windows.track(tracked);
			windows.show(fakeDesktop(widened, null, 1));
		});

		it("moves assist and remembers where the user had it", async () => {
			await windows.start(true).makeRoom("session1");
			expect(windows.placeWindows.mock.lastCall?.[0]).toMatchObject({
				moves: [{ hwnd: "assist", to: rect(0, 0, 1920, 2088) }],
				restores: [],
			});
			expect(windows.placeWindows.mock.lastCall?.[0].raise).toBeUndefined();
			expect(windows.saved()).toMatchObject([
				{ hwnd: "assist", earlier: { outer: assistWindow.outer } },
				{ hwnd: "agent1" },
			]);
		});

		it("does not look at the desktop on Windows, or without agent windows", async () => {
			await windows.start().makeRoom("session1");
			windows.track([]);
			await windows.start(true).makeRoom("session1");
			expect(windows.readDesktop).not.toHaveBeenCalled();
		});
	});

	it("fails when no window has the marker", async () => {
		windows.show(fakeDesktop([assistWindow, userBrowser]));
		await expect(windows.start().opened("marked", "88-1")).rejects.toThrow(
			"no Firefox window has the marked title",
		);
	});

	it("logs a check that fails and still makes the next one", async () => {
		const tiler = windows.start();
		await tiler.opened("marked", "88-1");
		windows.readDesktop.mockRejectedValueOnce(new Error("timed out"));
		tiler.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(300);
		expect(console.log).toHaveBeenCalledWith(
			expect.stringContaining("timed out"),
		);
		windows.close("agent1");
		tiler.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(300);
		expect(windows.saved()).toEqual([]);
	});
});
