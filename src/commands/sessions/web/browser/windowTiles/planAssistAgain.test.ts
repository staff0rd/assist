import { describe, expect, it } from "vitest";
import {
	agentWindow,
	assistArea,
	assistWindow,
	fakeDesktop,
	rect,
} from "./fakeDesktop";
import {
	carriedOut,
	openAgents,
	targets,
	withFrame,
	without,
} from "./openAgents";
import { planRoom } from "./planRoom";
import { planTiles } from "./planTiles";
import type { DesktopWindow, Rect, TrackedWindow } from "./types";

const left = rect(0, 0, 1920, 2088);
const right = rect(1920, 0, 1920, 2088);
const topRight = rect(1920, 0, 1920, 1044);
const bottomRight = rect(1920, 1044, 1920, 1044);
const wide = rect(0, 0, 3000, 2088);

type State = { windows: DesktopWindow[]; tracked: TrackedWindow[] };

const plan = (
	{ windows, tracked }: State,
	opened: string | null = null,
	monitors = 1,
) =>
	planTiles(fakeDesktop(windows, opened, monitors), tracked, undefined, true);

const inFront = (windows: DesktopWindow[], hwnd: string) => [
	...windows.filter((w) => w.hwnd === hwnd),
	...without(windows, hwnd),
];

const onMonitor = (
	windows: DesktopWindow[],
	hwnd: string,
	monitorIndex: number,
) => windows.map((w) => (w.hwnd === hwnd ? { ...w, monitorIndex } : w));

/** One agent window beside assist, which the user then resized and which is in front. */
function resized(to: Rect): State {
	const { windows, tracked } = openAgents(1, {
		startWith: [assistWindow],
		monitors: 1,
	});
	const sized = withFrame(windows, "assist", to);
	return { tracked, windows: inFront(onMonitor(sized, "agent1", 0), "assist") };
}

const open = ({ windows, tracked }: State, hwnd: string) => {
	const state = { tracked, windows: [agentWindow(hwnd), ...windows] };
	const opening = plan(state, hwnd);
	return { opening, after: carriedOut(opening, state.windows) };
};

const restoredTo = (outer: Rect) => [
	expect.objectContaining({ hwnd: "assist", outer }),
];

describe("planTiles when assist makes room again", () => {
	it.each([assistArea, wide])(
		"moves a resized assist back, and keeps the agent window it hid",
		(size) => {
			const { opening } = open(resized(size), "agent2");
			expect(targets(opening)).toEqual({
				assist: left,
				agent1: topRight,
				agent2: bottomRight,
			});
		},
	);

	it("puts assist back to the size it had before it last made room", () => {
		const state = resized(wide);
		const sized = {
			...state,
			windows: state.windows.map((w) =>
				w.hwnd === "assist" ? { ...w, outer: wide } : w,
			),
		};
		const { after } = open(sized, "agent2");
		const windows = without(without(after.windows, "agent1"), "agent2");
		expect(plan({ ...after, windows }).restores).toEqual(restoredTo(wide));
	});

	it("leaves a resized assist alone when one of its agent windows closes", () => {
		const { after } = open(resized(wide), "agent2");
		const again = {
			...after,
			windows: withFrame(
				without(after.windows, "agent2"),
				"assist",
				assistArea,
			),
		};
		const closed = plan(again);
		expect(targets(closed)).toEqual({ agent1: right });
		expect(closed.restores).toEqual([]);
		expect(closed.tracked.some(({ assist }) => assist)).toBe(true);
	});

	it("puts a resized assist back once every agent window is gone", () => {
		const state = resized(wide);
		const closed = plan({
			...state,
			windows: without(state.windows, "agent1"),
		});
		expect(closed.restores).toEqual(restoredTo(assistArea));
	});

	it("keeps the earlier place when the user puts assist back on its tile themselves", () => {
		const state = resized(wide);
		const seen = plan(state).tracked;
		const back = {
			tracked: seen,
			windows: withFrame(state.windows, "assist", left),
		};
		const { opening } = open(back, "agent2");
		expect(targets(opening).assist).toBeUndefined();
		expect(opening.tracked.find(({ assist }) => assist)?.earlier.outer).toEqual(
			assistArea,
		);
	});

	it("leaves a browser window the user moved", () => {
		const state = resized(assistArea);
		const moved = withFrame(state.windows, "agent1", rect(2000, 300, 900, 700));
		const { opening } = open({ ...state, windows: moved }, "agent2");
		expect(targets(opening)).toEqual({ assist: left, agent2: right });
	});

	it("keeps a minimised assist's place until it can be moved", () => {
		const state = resized(wide);
		const tracked = plan(state).tracked;
		const windows = state.windows.map((w) =>
			w.assist ? { ...w, minimized: true } : w,
		);
		const { opening } = open({ tracked, windows }, "agent2");
		expect(targets(opening).assist).toBeUndefined();
		expect(opening.tracked.find(({ assist }) => assist)).toMatchObject({
			earlier: { outer: assistArea },
		});
	});
});

describe("planRoom", () => {
	const room = ({ windows, tracked }: State, owner?: string, monitors = 1) =>
		planRoom(fakeDesktop(windows, null, monitors), tracked, owner);

	it("moves only assist, without raising anything", () => {
		const making = room(resized(assistArea), "session1");
		expect(targets(making)).toEqual({ assist: left });
		expect(making.raise).toBeUndefined();
	});

	it("moves nothing while assist is on its tile", () => {
		expect(room(resized(left), "session1").moves).toEqual([]);
	});

	it("makes room for an agent window the user moved, and leaves that one", () => {
		const state = resized(assistArea);
		const windows = withFrame(
			state.windows,
			"agent1",
			rect(2000, 300, 900, 700),
		);
		expect(targets(room({ ...state, windows }, "session1"))).toEqual({
			assist: left,
		});
	});

	it("leaves assist alone when the asking window is on the other monitor", () => {
		const { windows, tracked } = openAgents(4);
		const state = {
			tracked,
			windows: withFrame(windows, "assist", assistArea),
		};
		expect(room(state, "session1", 2).moves).toEqual([]);
		const read = onMonitor(state.windows, "agent4", 0);
		expect(targets(room({ tracked, windows: read }, "session4", 2))).toEqual({
			assist: left,
		});
	});
});
