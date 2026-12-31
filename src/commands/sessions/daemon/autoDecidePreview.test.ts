import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import type { SessionManager } from "./SessionManager";
import { sessionSettingHandlers } from "./sessionSettingHandlers";

const repoYolo = vi.hoisted(() => ({ on: false }));
vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => repoYolo.on }));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));
const reportFailure = vi.hoisted(() => vi.fn());
vi.mock("./autopilot/autopilotScheduler", () => ({
	autopilotScheduler: { reportFailure },
}));

beforeEach(() => {
	vi.clearAllMocks();
	repoYolo.on = false;
});

type Waiter = SessionClient & { sent: Record<string, unknown>[] };

function makeClient(): Waiter {
	const sent: Record<string, unknown>[] = [];
	return { sent, send: (data: string) => sent.push(JSON.parse(data)) };
}

const recommended = JSON.stringify({
	questions: [
		{
			question: "Pick?",
			header: "Pick",
			multiSelect: false,
			options: [
				{ label: "A (Recommended)", description: "" },
				{ label: "B", description: "" },
			],
		},
	],
});

function setup(overrides: Partial<Session>) {
	const session = makeSession({ id: "1", cwd: "/repo", ...overrides });
	const coord = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
	const open = (requestId: string, fields: Record<string, unknown>) => {
		const waiter = makeClient();
		coord.set(waiter, {
			sessionId: "1",
			requestId,
			title: requestId,
			body: "",
			prNumber: null,
			previewKey: requestId,
			...fields,
		});
		return waiter;
	};
	const openIds = () =>
		session.openPreviewEntries?.map((e) => e.preview.requestId);
	return { session, coord, open, openIds };
}

const decided = (waiter: Waiter, requestId: string) =>
	expect(waiter.sent).toEqual([
		expect.objectContaining({ type: "pr-decision", requestId }),
	]);

const startable = { kind: "backlog-item", canStart: true };

describe("auto-deciding with several previews open", () => {
	it("yolo answers each question it can and leaves the rest open", () => {
		const { open, openIds } = setup({ yolo: true });
		const ask = open("ask", { kind: "ask" });
		const first = open("q1", { kind: "question", body: recommended });
		const second = open("q2", { kind: "question", body: recommended });

		decided(first, "q1");
		decided(second, "q2");
		expect(ask.sent).toEqual([]);
		expect(openIds()).toEqual(["ask"]);
	});

	it("yolo approves each startable item and leaves the rest open", () => {
		const { open, openIds } = setup({ yolo: true });
		const first = open("b1", startable);
		const ask = open("ask", { kind: "ask" });
		const second = open("b2", startable);

		decided(first, "b1");
		decided(second, "b2");
		expect(ask.sent).toEqual([]);
		expect(openIds()).toEqual(["ask"]);
	});

	it("autopilot decides each preview and reports only the one it cannot answer", () => {
		const { open, openIds } = setup({ autopilot: "root" });
		const check = open("c1", {
			kind: "check",
			body: JSON.stringify({ title: "Works", steps: ["Do it"] }),
		});
		const pr = open("pr", { kind: "pr" });
		const ask = open("a1", { kind: "ask" });

		decided(check, "c1");
		decided(ask, "a1");
		expect(pr.sent).toEqual([]);
		expect(openIds()).toEqual(["pr"]);
		expect(reportFailure).toHaveBeenCalledTimes(1);
	});
});

describe("a proposed item with Auto start and Yolo", () => {
	const approve = { sessionId: "1", requestId: "b1", decision: "approve" };

	it.each([
		["off", {}],
		["on", { autoApprove: true }],
		["on and Yolo explicitly off", { autoApprove: true, yolo: false }],
	])("waits for the user with Yolo off and Auto start %s", (_l, toggles) => {
		const { open, openIds } = setup(toggles);

		expect(open("b1", startable).sent).toEqual([]);
		expect(openIds()).toEqual(["b1"]);
	});

	it("waits when the session turned off the repo's yolo", () => {
		repoYolo.on = true;
		const { open } = setup({ autoApprove: true, yolo: false });

		expect(open("b1", startable).sent).toEqual([]);
	});

	it.each([
		["the toggle", true, false],
		["the repo config", undefined, true],
	])("is approved but not started by Yolo alone from %s", (_l, yolo, repo) => {
		repoYolo.on = repo;
		const [decision] = setup({ yolo }).open("b1", startable).sent;

		expect(decision).toMatchObject({ decision: "approve", yolo: true });
		expect(decision).not.toHaveProperty("autostart");
	});

	it.each([
		["the toggle", true, false],
		["the repo config", undefined, true],
	])("is approved and started with both on, Yolo from %s", (_l, yolo, repo) => {
		repoYolo.on = repo;
		const { open } = setup({ autoApprove: true, yolo });
		const [decision] = open("b1", startable).sent;

		expect(decision).toMatchObject({
			decision: "approve",
			autostart: true,
			yolo: true,
		});
		expect(decision.startYolo).toBe(yolo);
	});

	it.each([[undefined], [false]])(
		"starts the run on the user's plain approval, keeping yolo %s",
		(yolo) => {
			const { coord, open } = setup({ autoApprove: true, yolo });
			const waiter = open("b1", startable);

			coord.decide(approve);

			expect(waiter.sent).toHaveLength(1);
			expect(waiter.sent[0]).toMatchObject({
				decision: "approve",
				autostart: true,
			});
			expect(waiter.sent[0].startYolo).toBe(yolo);
			expect(waiter.sent[0]).not.toHaveProperty("yolo");
		},
	);

	it("starts nothing on a plain approval with Auto start off", () => {
		const { coord, open } = setup({});
		const waiter = open("b1", startable);

		coord.decide(approve);

		expect(waiter.sent).toHaveLength(1);
		expect(waiter.sent[0]).not.toHaveProperty("autostart");
	});

	it("starts nothing when the user rejects it", () => {
		const { coord, open } = setup({ autoApprove: true });
		const waiter = open("b1", startable);

		coord.decide({ ...approve, decision: "reject" });

		expect(waiter.sent).toHaveLength(1);
		expect(waiter.sent[0]).toMatchObject({ decision: "reject" });
		expect(waiter.sent[0]).not.toHaveProperty("autostart");
	});

	it("keeps the start options the user chose", () => {
		const { coord, open } = setup({ autoApprove: true, yolo: false });
		const waiter = open("b1", startable);

		coord.decide({ ...approve, autostart: true, startYolo: true });

		expect(waiter.sent[0]).toMatchObject({ autostart: true, startYolo: true });
	});

	it("does not start a run from another kind of preview", () => {
		const { coord, open } = setup({ autoApprove: true });
		const waiter = open("b1", { kind: "ask" });

		coord.decide(approve);

		expect(waiter.sent[0]).not.toHaveProperty("autostart");
	});
});

describe("switching a toggle while a proposed item is open", () => {
	function switchOn(type: "set-yolo" | "set-autoapprove", toggles = {}) {
		const { session, coord, open, openIds } = setup(toggles);
		const waiter = open("b1", startable);
		sessionSettingHandlers[type](
			{ send: vi.fn() },
			{
				links: { route: () => false },
				session: () => session,
				update: (mutate: (s: Map<string, Session>) => boolean) =>
					mutate(new Map([["1", session]])),
				prPreview: coord,
			} as unknown as SessionManager,
			{ sessionId: "1", enabled: true },
		);
		return { session, waiter, openIds };
	}

	it("leaves it open when Auto start is switched on", () => {
		const { session, waiter, openIds } = switchOn("set-autoapprove");

		expect(session.autoApprove).toBe(true);
		expect(waiter.sent).toEqual([]);
		expect(openIds()).toEqual(["b1"]);
	});

	it.each([[true], [undefined]])(
		"approves it when Yolo is switched on, with Auto start %s",
		(autoApprove) => {
			const { waiter } = switchOn("set-yolo", { autoApprove });

			decided(waiter, "b1");
			expect(waiter.sent[0].autostart).toBe(autoApprove);
		},
	);
});

it.each([
	["session 13: Auto start on, Yolo switched off", { yolo: false }],
	["session 19: Auto start on, Yolo never set", {}],
])("replays %s", (_label, toggles) => {
	const { coord, open, openIds } = setup({
		commandType: "assist",
		assistArgs: ["bug", "--once"],
		autoApprove: true,
		...toggles,
	});
	const waiter = open("b1", { ...startable, itemType: "bug" });

	expect(waiter.sent).toEqual([]);
	expect(openIds()).toEqual(["b1"]);

	coord.decide({ sessionId: "1", requestId: "b1", decision: "approve" });

	expect(waiter.sent[0]).toMatchObject({ autostart: true });
	expect(openIds()).toBeUndefined();
});

it.each([[true], [undefined]])(
	"carries yolo %s to the run an autopilot approval starts",
	(yolo) => {
		const { open } = setup({ autopilot: "root", yolo });
		const [decision] = open("b1", startable).sent;

		expect(decision).toMatchObject({ autostart: true, autopilot: true });
		expect(decision.startYolo).toBe(yolo);
		expect(daemonLog).toHaveBeenCalledWith(
			expect.stringContaining(` startYolo=${yolo ?? "-"} `),
		);
	},
);
