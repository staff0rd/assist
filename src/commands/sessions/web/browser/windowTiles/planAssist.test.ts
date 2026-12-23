import { describe, expect, it } from "vitest";
import {
	agentWindow,
	assistArea,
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

const left = rect(0, 0, 1920, 2088);
const right = rect(1920, 0, 1920, 2088);
const topRight = rect(1920, 0, 1920, 1044);
const bottomRight = rect(1920, 1044, 1920, 1044);

const assistRestore = {
	hwnd: "assist",
	outer: assistWindow.outer,
	unmaximizedOuter: assistWindow.unmaximizedOuter,
	maximized: true,
};

describe("planTiles beside assist", () => {
	it("moves assist to the left half for a fifth browser, as a temporary place", () => {
		const { plan } = openAgents(4);
		expect(plan.moves).toEqual([
			{ hwnd: "assist", to: left, temporary: true },
			{ hwnd: "agent4", to: right },
		]);
	});

	it("stacks a sixth browser without moving assist again", () => {
		const { plan } = openAgents(5);
		expect(targets(plan)).toEqual({ agent4: topRight, agent5: bottomRight });
	});

	it("moves nothing for a seventh browser", () => {
		const { plan } = openAgents(6);
		expect(plan).toMatchObject({ moves: [], restores: [], raise: "agent6" });
	});

	it("keeps assist on the left half until both browsers beside it are gone", () => {
		const six = openAgents(5);
		const five = planTiles(
			fakeDesktop(without(six.windows, "agent5")),
			six.tracked,
		);
		expect(five.restores).toEqual([]);
		expect(targets(five)).toEqual({ agent4: right });

		const after = carriedOut(five, without(six.windows, "agent5"));
		const four = planTiles(
			fakeDesktop(without(after.windows, "agent4")),
			after.tracked,
		);
		expect(four.moves).toEqual([]);
		expect(four.restores).toEqual([assistRestore]);
		expect(four.tracked.some(({ assist }) => assist)).toBe(false);
	});

	it("restores assist when a browser beside it takes a freed tile", () => {
		const { windows, tracked } = openAgents(4);
		const plan = planTiles(fakeDesktop(without(windows, "agent3")), tracked);
		expect(Object.keys(targets(plan))).toEqual(["agent4"]);
		expect(plan.restores).toEqual([assistRestore]);
	});

	it("leaves assist where the user moved it, and does not restore it", () => {
		const { windows, tracked } = openAgents(4);
		const moved = withFrame(windows, "assist", rect(0, 0, 1500, 2088));
		const opened = [agentWindow("agent5"), ...moved];
		const sixth = planTiles(fakeDesktop(opened, "agent5"), tracked);
		expect(targets(sixth)).toEqual({ agent4: topRight, agent5: bottomRight });

		const after = carriedOut(sixth, opened);
		const noAgents = after.windows.filter(({ pid }) => pid !== 9);
		expect(
			planTiles(fakeDesktop(noAgents), after.tracked).restores.map(
				({ hwnd }) => hwnd,
			),
		).toEqual(["user"]);
	});

	it("neither moves nor restores assist when it already has the left half", () => {
		const snapped = {
			...assistWindow,
			maximized: false,
			visibleFrame: left,
			outer: left,
		};
		const { windows, tracked, plan } = openAgents(4, {
			startWith: [snapped, userBrowser],
		});
		expect(targets(plan)).toEqual({ agent4: right });
		const closed = planTiles(fakeDesktop(without(windows, "agent4")), tracked);
		expect(closed).toMatchObject({ moves: [], restores: [] });
	});

	it("leaves a minimised assist window alone", () => {
		const { plan } = openAgents(4, {
			startWith: [{ ...assistWindow, minimized: true }, userBrowser],
		});
		expect(targets(plan)).toEqual({ agent4: right });
	});

	describe("with one monitor", () => {
		const browserInFront = [
			fakeWindow("user", {
				pid: 7,
				monitorIndex: 0,
				visibleFrame: rect(300, 100, 1900, 1500),
			}),
			assistWindow,
		];

		it("gives assist the left half and one browser the right", () => {
			const { frames } = openAgents(1, {
				startWith: [assistWindow],
				monitors: 1,
			});
			expect(frames).toEqual({ assist: left, agent1: right });
		});

		it("stacks the user's browser and an agent window, and restores both", () => {
			const { frames, windows, tracked } = openAgents(1, {
				startWith: browserInFront,
				monitors: 1,
			});
			expect(frames).toEqual({
				assist: left,
				user: topRight,
				agent1: bottomRight,
			});
			const closed = without(windows, "agent1");
			const plan = planTiles(fakeDesktop(closed, null, 1), tracked);
			expect(plan.restores.map(({ hwnd }) => hwnd)).toEqual(["assist", "user"]);
		});

		it("moves nothing for a third browser", () => {
			const { plan } = openAgents(2, {
				startWith: browserInFront,
				monitors: 1,
			});
			expect(plan).toMatchObject({ moves: [], raise: "agent2" });
		});

		it("does not count a browser hidden behind assist and the tiles together", () => {
			const hidden = {
				...userBrowser,
				monitorIndex: 0,
				visibleFrame: assistArea,
			};
			const { frames } = openAgents(2, {
				startWith: [assistWindow, hidden],
				monitors: 1,
			});
			expect(frames).toEqual({
				assist: left,
				user: assistArea,
				agent1: topRight,
				agent2: bottomRight,
			});
		});

		it("still uses the right half when assist isn't open", () => {
			const { frames } = openAgents(1, { startWith: [], monitors: 1 });
			expect(frames).toEqual({ agent1: right });
		});
	});
});
