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
	const placeWindows = vi.fn(async ({ moves, restores, raise }: Placement) => {
		const frames = new Map(moves.map(({ hwnd, to }) => [hwnd, to]));
		for (const { hwnd, outer } of restores) frames.set(hwnd, outer);
		desktop = {
			...desktop,
			windowsFrontToBack: desktop.windowsFrontToBack.map((w) => {
				const frame = frames.get(w.hwnd);
				return frame
					? { ...w, maximized: false, visibleFrame: frame, outer: frame }
					: w;
			}),
		};
		return desktop.windowsFrontToBack
			.filter(({ hwnd }) => frames.has(hwnd) || hwnd === raise)
			.map(({ hwnd, visibleFrame }) => ({ hwnd, visibleFrame, ok: true }));
	});
	const readDesktop = vi.fn(async () => desktop);
	const startTiler = () =>
		createWindowTiler({
			readDesktop,
			placeWindows,
			tracked: { load: () => saved, save: (windows) => void (saved = windows) },
		});
	return {
		start: startTiler,
		readDesktop,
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
		await windows.start().opened("marked");
		expect(windows.readDesktop).toHaveBeenCalledWith("marked");
		expect(windows.saved()).toMatchObject([
			{ hwnd: "user", placedFrame: rect(3840, 0, 1920, 2088) },
			{ hwnd: "agent1", placedFrame: rect(5760, 0, 1920, 2088) },
		]);
	});

	it("restores the user's browser after a restart of the web server", async () => {
		await windows.start().opened("marked");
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
		await tiler.opened("marked");
		windows.placeWindows.mockClear();
		tiler.mayHaveClosed();
		await vi.advanceTimersByTimeAsync(5_000);
		expect(windows.readDesktop).toHaveBeenCalledTimes(3);
		expect(windows.placeWindows).not.toHaveBeenCalled();
	});

	it("checks again for a window that is slow to close", async () => {
		const tiler = windows.start();
		await tiler.opened("marked");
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
		await expect(tiler.opened("marked")).rejects.toThrow("timed out");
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

	it("fails when no window has the marker", async () => {
		windows.show(fakeDesktop([assistWindow, userBrowser]));
		await expect(windows.start().opened("marked")).rejects.toThrow(
			"no Firefox window has the marked title",
		);
	});

	it("logs a check that fails and still makes the next one", async () => {
		const tiler = windows.start();
		await tiler.opened("marked");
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
