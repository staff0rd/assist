import { describe, expect, it, vi } from "vitest";
import { fakeDesktop, rect } from "./fakeDesktop";
import { openAgents, without } from "./openAgents";
import { planTiles } from "./planTiles";
import { tileIfOneClosed } from "./tileIfOneClosed";
import type { DesktopWindow } from "./types";

const away = (windows: DesktopWindow[], hwnd: string, frame?: object) =>
	windows.map((window) =>
		window.hwnd === hwnd
			? {
					...window,
					...frame,
					onOtherVirtualDesktop: true,
					outOfReach: true,
				}
			: window,
	);
const fullScreen = { visibleFrame: rect(3840, 0, 3840, 2160) };

describe("a tiled window in another Space or in full screen", () => {
	it("goes back only once it can be reached again", () => {
		const { windows, tracked } = openAgents(1);
		const left = without(windows, "agent1");
		const waiting = planTiles(
			fakeDesktop(away(left, "user", fullScreen)),
			tracked,
		);
		expect(waiting).toMatchObject({ moves: [], restores: [] });
		expect(waiting.tracked.map(({ hwnd }) => hwnd)).toEqual(["user"]);

		const reachable = planTiles(fakeDesktop(left), waiting.tracked);
		expect(reachable.restores).toMatchObject([
			{ hwnd: "user", maximized: true },
		]);
		expect(reachable.tracked).toEqual([]);
	});

	it("does not keep track of one that is where it was", () => {
		const { windows, tracked } = openAgents(1);
		const [{ earlier }] = tracked;
		const left = away(without(windows, "agent1"), "user", earlier);
		expect(planTiles(fakeDesktop(left), tracked).tracked).toEqual([]);
	});

	it("keeps assist's earlier place while assist is away", () => {
		const { windows, tracked } = openAgents(4);
		const left = away(without(windows, "agent4"), "assist");
		const plan = planTiles(fakeDesktop(left), tracked);
		expect(plan.restores).toEqual([]);
		expect(plan.tracked).toContainEqual(
			expect.objectContaining({ hwnd: "assist" }),
		);
	});

	it("neither moves nor closes an ended session's window", () => {
		const { windows, tracked } = openAgents(4);
		const desktop = fakeDesktop(away(windows, "agent1"), "agent4");
		const plan = planTiles(desktop, tracked, {
			owner: "session4",
			at: 9,
			ended: new Set(["session1"]),
		});
		expect(plan.close).toBeUndefined();
		expect(plan.moves.map(({ hwnd }) => hwnd)).not.toContain("agent1");
	});

	it("is put back at the next check after the agent windows are gone", async () => {
		const { windows, tracked } = openAgents(1);
		const desktop = fakeDesktop(without(windows, "agent1"));
		const placeWindows = vi.fn(async () => []);
		const save = vi.fn();
		vi.spyOn(console, "log").mockImplementation(() => undefined);
		await tileIfOneClosed({
			readDesktop: async () => desktop,
			placeWindows,
			endedOwners: async () => new Set(),
			tracked: { load: () => tracked.filter(({ agent }) => !agent), save },
		});
		expect(placeWindows).toHaveBeenCalledWith(
			expect.objectContaining({
				restores: [expect.objectContaining({ hwnd: "user" })],
			}),
		);
		expect(save).toHaveBeenLastCalledWith([]);
	});
});
