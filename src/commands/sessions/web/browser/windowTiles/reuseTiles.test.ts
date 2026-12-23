import { describe, expect, it } from "vitest";
import {
	agentWindow,
	assistWindow,
	fakeDesktop,
	fakeWindow,
	rect,
	userBrowser,
} from "./fakeDesktop";
import {
	carriedOut,
	openAgents,
	targets,
	withFrame,
	without,
} from "./openAgents";
import { planTiles } from "./planTiles";
import type { DesktopWindow, TrackedWindow } from "./types";

type State = {
	windows: DesktopWindow[];
	tracked: TrackedWindow[];
	monitors?: number;
};

const topRight = rect(5760, 0, 1920, 1044);
const bottomLeft = rect(3840, 1044, 1920, 1044);

function open(
	hwnd: string,
	{ windows, tracked, monitors }: State,
	...endedAgents: number[]
) {
	const opened = [agentWindow(hwnd), ...windows];
	const plan = planTiles(fakeDesktop(opened, hwnd, monitors), tracked, {
		owner: hwnd,
		at: 100,
		ended: new Set(endedAgents.map((n) => `session${n}`)),
	});
	return { plan, monitors, ...carriedOut(plan, opened) };
}

function close(hwnd: string, { windows, tracked, monitors }: State) {
	const left = without(windows, hwnd);
	const plan = planTiles(fakeDesktop(left, null, monitors), tracked);
	return { plan, monitors, ...carriedOut(plan, left) };
}

const usedAt = (state: State, hwnd: string, at: number): State => ({
	...state,
	tracked: state.tracked.map((entry) =>
		entry.hwnd === hwnd ? { ...entry, usedAt: at } : entry,
	),
});

const frameOf = ({ windows }: State, hwnd: string) =>
	windows.find((window) => window.hwnd === hwnd)?.visibleFrame;

describe("planTiles when tiles run out", () => {
	it("gives the oldest ended session's tile to a fifth browser, and moves nothing else", () => {
		const { plan } = open("new", openAgents(3), 3, 2);
		expect(plan.close).toBe("agent2");
		expect(targets(plan)).toEqual({ new: bottomLeft });
		expect(plan.tracked.map(({ hwnd }) => hwnd)).toEqual([
			"user",
			"agent1",
			"new",
			"agent3",
		]);
	});

	it("takes the session that ended longest ago, not the first tile", () => {
		const state = usedAt(openAgents(3), "agent1", 50);
		expect(open("new", state, 1, 3).plan.close).toBe("agent3");
	});

	it("closes no ended window while a tile is free", () => {
		const { plan } = open("new", openAgents(2), 1);
		expect(plan.close).toBeUndefined();
		expect(Object.keys(targets(plan))).toContain("new");
	});

	it("closes nothing for a fifth browser when every session is running", () => {
		const { plan } = open("new", openAgents(3));
		expect(plan.close).toBeUndefined();
		expect(targets(plan)).toHaveProperty("assist");
	});

	it("replaces an ended window while assist is already shrunk", () => {
		const { plan } = open("new", openAgents(4), 1);
		expect(plan.close).toBe("agent1");
		expect(targets(plan)).toEqual({ new: topRight });
	});

	it("does not close an ended window the user moved", () => {
		const state = openAgents(4);
		const windows = withFrame(
			state.windows,
			"agent1",
			rect(100, 100, 900, 900),
		);
		const { plan } = open("new", { ...state, windows }, 1);
		expect(plan.close).toBeUndefined();
		expect(targets(plan)).not.toHaveProperty("agent1");
	});

	it("opens a seventh browser on top of the least recently used agent window", () => {
		const { plan } = open("new", usedAt(openAgents(5), "agent1", 50));
		expect(plan).toMatchObject({ raise: "new", restores: [] });
		expect(plan.close).toBeUndefined();
		expect(targets(plan)).toEqual({ new: bottomLeft });
	});

	it("puts an eighth browser on another window than the seventh", () => {
		const seven = open("new", openAgents(5));
		expect(targets(seven.plan)).toEqual({ new: topRight });
		expect(targets(open("newer", seven).plan)).toEqual({ newer: bottomLeft });
	});

	it("shows the window underneath again when the one on top closes", () => {
		const seven = open("new", openAgents(5));
		const { plan } = close("new", seven);
		expect(plan).toMatchObject({ moves: [], restores: [] });
		expect(plan.tracked).toHaveLength(7);
	});

	it("moves stacked windows together when another closes", () => {
		const seven = open("new", openAgents(5));
		const after = ["agent5", "agent4", "agent3"].reduce<State>(
			(state, hwnd) => close(hwnd, state),
			seven,
		);
		expect(frameOf(after, "new")).toEqual(topRight);
		const two = close("agent2", after);
		expect(frameOf(two, "new")).toEqual(rect(5760, 0, 1920, 2088));
		expect(frameOf(two, "agent1")).toEqual(frameOf(two, "new"));
	});

	it("only raises a new window when the user's browsers fill every tile", () => {
		const browsers = Array.from({ length: 6 }, (_, n) =>
			fakeWindow(`mine${n}`, {
				pid: 20 + n,
				visibleFrame: rect(3840 + n * 300, 0, 300, 900),
			}),
		);
		const { plan } = open("new", {
			windows: [assistWindow, ...browsers],
			tracked: [],
		});
		expect(targets(plan)).not.toHaveProperty("new");
		expect(plan.raise).toBe("new");
	});

	it("gives a tile to a window already open that is now a session's", () => {
		const state = openAgents(3);
		const plan = planTiles(
			fakeDesktop(state.windows, "agent2"),
			state.tracked,
			{
				owner: "88-9",
				at: 100,
				ended: new Set(["session1"]),
			},
		);
		expect(plan).toMatchObject({ moves: [], raise: "agent2" });
		expect(plan.close).toBeUndefined();
		expect(plan.tracked[2]).toMatchObject({ owner: "88-9", usedAt: 100 });
	});

	describe("with one monitor", () => {
		const right = rect(1920, 0, 1920, 1044);
		const bottomRight = rect(1920, 1044, 1920, 1044);
		const mine = {
			...userBrowser,
			monitorIndex: 0,
			maximized: false,
			visibleFrame: rect(300, 100, 1900, 1500),
		};
		const withUser = () => ({
			...openAgents(1, { startWith: [mine, assistWindow], monitors: 1 }),
			monitors: 1,
		});
		const agentsOnly = () => ({
			...openAgents(2, { startWith: [assistWindow], monitors: 1 }),
			monitors: 1,
		});

		it("replaces an ended window when both tiles are full", () => {
			const { plan } = open("new", agentsOnly(), 1);
			expect(plan.close).toBe("agent1");
			expect(targets(plan)).toEqual({ new: right });
		});

		it("opens on top of the agent window, never the user's browser", () => {
			const { plan } = open("new", withUser());
			expect(plan.close).toBeUndefined();
			expect(targets(plan)).toEqual({ new: bottomRight });
		});

		it("restores assist and the user's browser after stacked windows close", () => {
			const one = close("new", open("new", withUser()));
			expect(one.plan).toMatchObject({ moves: [], restores: [] });
			const none = close("agent1", one);
			expect(none.plan.restores.map(({ hwnd }) => hwnd)).toEqual([
				"assist",
				"user",
			]);
		});
	});
});
