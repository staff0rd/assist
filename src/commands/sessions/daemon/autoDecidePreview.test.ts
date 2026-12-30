import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";

vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => true }));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));
const reportFailure = vi.hoisted(() => vi.fn());
vi.mock("./autopilot/autopilotScheduler", () => ({
	autopilotScheduler: { reportFailure },
}));

beforeEach(() => vi.clearAllMocks());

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

	it("auto-approve approves each startable item and leaves the rest open", () => {
		const { open, openIds } = setup({ autoApprove: true });
		const startable = { kind: "backlog-item", canStart: true };
		const first = open("b1", startable);
		const ask = open("ask", { kind: "ask" });
		const second = open("b2", startable);

		decided(first, "b1");
		decided(second, "b2");
		expect(ask.sent).toEqual([]);
		expect(openIds()).toEqual(["ask"]);
	});

	it("auto-approve decides the previews already open when it is switched on", () => {
		const { session, coord, open, openIds } = setup({});
		const startable = { kind: "backlog-item", canStart: true };
		const first = open("b1", startable);
		const ask = open("ask", { kind: "ask" });
		const second = open("b2", startable);
		expect(openIds()).toEqual(["b2", "ask", "b1"]);

		session.autoApprove = true;
		coord.answerAutoApprove("1");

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

describe.each([
	["auto-approve", { autoApprove: true }],
	["autopilot", { autopilot: "root" }],
])("the run started by an %s approval", (_label, automatic) => {
	const startable = { kind: "backlog-item", canStart: true };

	it("carries the session's yolo when it is on", () => {
		const { open } = setup({ ...automatic, yolo: true });

		const [decision] = open("b1", startable).sent;

		expect(decision).toMatchObject({ autostart: true, startYolo: true });
		expect(daemonLog).toHaveBeenCalledWith(
			expect.stringContaining(" startYolo=true "),
		);
	});

	it("leaves yolo to the repo config when the session never set it", () => {
		const { open } = setup(automatic);

		const [decision] = open("b1", startable).sent;

		expect(decision).toMatchObject({ autostart: true });
		expect(decision).not.toHaveProperty("startYolo");
		expect(daemonLog).toHaveBeenCalledWith(
			expect.stringContaining(" startYolo=- "),
		);
	});
});

it("carries yolo off to the run started by an auto-approve approval", () => {
	const { open } = setup({ autoApprove: true, yolo: false });

	const [decision] = open("b1", {
		kind: "backlog-item",
		canStart: true,
	}).sent;

	expect(decision).toMatchObject({ autostart: true, startYolo: false });
	expect(daemonLog).toHaveBeenCalledWith(
		expect.stringContaining(" startYolo=false "),
	);
});

it("does not add the session's yolo to an approval by hand", () => {
	const { coord, open } = setup({ yolo: true });
	const waiter = open("b1", { kind: "backlog-item", canStart: true });

	coord.decide({
		sessionId: "1",
		requestId: "b1",
		decision: "approve",
		autostart: true,
	});

	expect(waiter.sent).toHaveLength(1);
	expect(waiter.sent[0]).not.toHaveProperty("startYolo");
});
