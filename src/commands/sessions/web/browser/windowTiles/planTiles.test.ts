import { describe, expect, it } from "vitest";
import {
	agentWindow,
	assistWindow,
	fakeDesktop,
	fakeWindow,
	otherArea,
	rect,
	userBrowser,
} from "./fakeDesktop";
import { planTiles } from "./planTiles";
import type { DesktopWindow, Rect, TilePlan, TrackedWindow } from "./types";

const left = rect(3840, 0, 1920, 2088);
const right = rect(5760, 0, 1920, 2088);
const topLeft = rect(3840, 0, 1920, 1044);
const topRight = rect(5760, 0, 1920, 1044);
const bottomLeft = rect(3840, 1044, 1920, 1044);
const bottomRight = rect(5760, 1044, 1920, 1044);

const targets = ({ moves }: TilePlan) =>
	Object.fromEntries(moves.map(({ hwnd, to }) => [hwnd, to]));

function carriedOut(
	plan: TilePlan,
	windows: DesktopWindow[],
): { windows: DesktopWindow[]; tracked: TrackedWindow[] } {
	const moved = targets(plan);
	const after = windows.map((window) => {
		const to = moved[window.hwnd];
		return to
			? { ...window, maximized: false, visibleFrame: to, outer: to }
			: window;
	});
	const frameOf = (hwnd: string) =>
		after.find((window) => window.hwnd === hwnd)?.visibleFrame;
	return {
		windows: after,
		tracked: plan.tracked.map((entry) => ({
			...entry,
			placedFrame: frameOf(entry.hwnd),
		})),
	};
}

function openAgents(count: number, startWith = [assistWindow, userBrowser]) {
	let windows: DesktopWindow[] = startWith;
	let tracked: TrackedWindow[] = [];
	let plan: TilePlan | undefined;
	for (let n = 1; n <= count; n++) {
		windows = [agentWindow(`agent${n}`), ...windows];
		plan = planTiles(fakeDesktop(windows, `agent${n}`), tracked);
		({ windows, tracked } = carriedOut(plan, windows));
	}
	const frames = Object.fromEntries(
		windows.map(({ hwnd, visibleFrame }) => [hwnd, visibleFrame]),
	);
	return { windows, tracked, frames, plan: plan as TilePlan };
}

const without = (windows: DesktopWindow[], hwnd: string) =>
	windows.filter((window) => window.hwnd !== hwnd);

const withFrame = (
	windows: DesktopWindow[],
	hwnd: string,
	visibleFrame: Rect,
) => windows.map((w) => (w.hwnd === hwnd ? { ...w, visibleFrame } : w));

describe("planTiles", () => {
	it.each([
		[1, { user: left, agent1: right }],
		[2, { user: left, agent1: topRight, agent2: bottomRight }],
		[
			3,
			{
				user: topLeft,
				agent1: topRight,
				agent2: bottomLeft,
				agent3: bottomRight,
			},
		],
	])(
		"tiles the user's browser first with %i agent windows, and leaves assist alone",
		(count, expected) => {
			const { frames, plan } = openAgents(count);
			expect(frames).toMatchObject(expected);
			expect(plan.raise).toBe(`agent${count}`);
			expect(plan.moves.map(({ hwnd }) => hwnd)).not.toContain("assist");
		},
	);

	it("fills the other monitor with a lone agent window", () => {
		expect(openAgents(1, [assistWindow]).frames.agent1).toEqual(otherArea);
	});

	it("moves nothing for a fifth browser", () => {
		const { plan } = openAgents(4);
		expect(plan.moves).toEqual([]);
		expect(plan.raise).toBe("agent4");
	});

	it("fills the space of a closed agent window", () => {
		const { windows, tracked } = openAgents(2);
		const plan = planTiles(fakeDesktop(without(windows, "agent1")), tracked);
		expect(targets(plan)).toEqual({ agent2: right });
	});

	it("restores the user's browser when the last agent window closes", () => {
		const { windows, tracked } = openAgents(1);
		const plan = planTiles(fakeDesktop(without(windows, "agent1")), tracked);
		expect(plan).toEqual({
			moves: [],
			restores: [
				{
					hwnd: "user",
					outer: userBrowser.outer,
					unmaximizedOuter: userBrowser.unmaximizedOuter,
					maximized: true,
				},
			],
			tracked: [],
		});
	});

	it("leaves a window the user moved where it is, and gives its tile away", () => {
		const { windows, tracked } = openAgents(1);
		const moved = withFrame(windows, "user", rect(4000, 300, 1500, 900));
		const opened = [agentWindow("agent2"), ...moved];
		const plan = planTiles(fakeDesktop(opened, "agent2"), tracked);
		expect(targets(plan)).toEqual({ agent1: left, agent2: right });

		const after = carriedOut(plan, opened);
		const closed = after.windows.filter(({ pid }) => pid !== 9);
		expect(planTiles(fakeDesktop(closed), after.tracked).restores).toEqual([]);
	});

	it("leaves a window alone after the user moves it back", () => {
		const { windows, tracked } = openAgents(1);
		const moved = withFrame(windows, "agent1", rect(4000, 300, 1500, 900));
		const first = planTiles(
			fakeDesktop([agentWindow("agent2"), ...moved], "agent2"),
			tracked,
		);
		const back = planTiles(
			fakeDesktop([agentWindow("agent3"), ...windows], "agent3"),
			first.tracked,
		);
		expect(targets(back)).not.toHaveProperty("agent1");
	});

	it("treats a few pixels of settling as unmoved", () => {
		const { windows, tracked } = openAgents(1);
		const settled = withFrame(windows, "agent1", { ...right, width: 1916 });
		const plan = planTiles(
			fakeDesktop([agentWindow("agent2"), ...settled], "agent2"),
			tracked,
		);
		expect(targets(plan)).toMatchObject({ agent1: topRight });
	});

	it("keeps tracking windows that are minimised or on another virtual desktop, without giving them a tile", () => {
		const { windows, tracked } = openAgents(2);
		const hidden = windows.map((window) => {
			if (window.hwnd === "agent1")
				return {
					...window,
					minimized: true,
					visibleFrame: rect(-32000, -32000, 200, 30),
				};
			return window.hwnd === "agent2"
				? { ...window, onOtherVirtualDesktop: true }
				: window;
		});
		const plan = planTiles(
			fakeDesktop([agentWindow("agent3"), ...hidden], "agent3"),
			tracked,
		);
		expect(targets(plan)).toEqual({ agent3: right });
		expect(plan.tracked.some(({ movedByUser }) => movedByUser)).toBe(false);
		expect(plan.tracked).toHaveLength(4);
	});

	it("counts other browsers, but not covered ones or other apps", () => {
		const chrome = fakeWindow("chrome", { process: "chrome", pid: 20 });
		const slack = fakeWindow("slack", {
			process: "slack",
			pid: 21,
			visibleFrame: rect(6000, 0, 1600, 1500),
		});
		const covered = fakeWindow("covered", {
			pid: 22,
			visibleFrame: rect(6100, 100, 800, 700),
		});
		const { frames } = openAgents(1, [assistWindow, chrome, slack, covered]);
		expect(frames).toEqual({
			assist: assistWindow.visibleFrame,
			chrome: left,
			slack: slack.visibleFrame,
			covered: covered.visibleFrame,
			agent1: right,
		});
	});

	it("still counts the user's browser when the new agent window opened over it", () => {
		const opened = agentWindow("agent1", otherArea);
		const plan = planTiles(
			fakeDesktop([opened, assistWindow, userBrowser], "agent1"),
			[],
		);
		expect(targets(plan)).toEqual({ user: left, agent1: right });
	});

	it("places a new agent window that another app covers", () => {
		const app = fakeWindow("app", { process: "", visibleFrame: otherArea });
		const plan = planTiles(
			fakeDesktop([app, agentWindow("agent1")], "agent1"),
			[],
		);
		expect(targets(plan)).toEqual({ agent1: otherArea });
	});

	it("uses the monitor that isn't primary when assist isn't open", () => {
		expect(openAgents(1, []).frames.agent1).toEqual(otherArea);
	});

	it("only raises the agent window when there is one monitor", () => {
		const desktop = fakeDesktop(
			[agentWindow("agent1"), assistWindow, userBrowser],
			"agent1",
		);
		const plan = planTiles(
			{ ...desktop, monitors: desktop.monitors.slice(0, 1) },
			[],
		);
		expect(plan).toMatchObject({ moves: [], restores: [], raise: "agent1" });
		expect(plan.tracked.map(({ hwnd }) => hwnd)).toEqual(["agent1"]);
	});
});
