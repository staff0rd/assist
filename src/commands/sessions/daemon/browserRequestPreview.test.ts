import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionClient } from "./broadcast";
import { closeEndedSessionRequests } from "./closeEndedSessionRequests";
import type { Session } from "./createSession";
import { persistedOpenPreviews } from "./persistedOpenPreviews";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { daemonRestartInterruption } from "./SessionInterruption";

vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => true }));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));
const reportFailure = vi.hoisted(() => vi.fn());
vi.mock("./autopilot/autopilotScheduler", () => ({
	autopilotScheduler: { reportFailure },
}));

beforeEach(() => vi.clearAllMocks());

function open(overrides: Partial<Session> = {}) {
	const session = makeSession({ id: "1", cwd: "/repo", ...overrides });
	const coord = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
	const sent: Record<string, unknown>[] = [];
	const waiter: SessionClient = {
		send: (data: string) => sent.push(JSON.parse(data)),
	};
	const set = (requestId: string) =>
		coord.set(waiter, {
			sessionId: "1",
			requestId,
			title: "Let assist act on unsplash.com?",
			body: "{}",
			prNumber: null,
			kind: "browser-request",
			previewKey: requestId,
		});
	set("r1");
	const decide = (fields: Record<string, unknown>) =>
		coord.decide({ sessionId: "1", requestId: "r1", ...fields });
	const openIds = () =>
		(session.openPreviewEntries ?? []).map((e) => e.preview.requestId);
	return { session, coord, sent, set, decide, openIds, waiter };
}

describe("browser request previews", () => {
	it.each([
		["yolo", { yolo: true }],
		["auto-approve", { autoApprove: true }],
		["autopilot", { autopilot: "a1" }],
	] as [string, Partial<Session>][])(
		"are left for the user under %s",
		(_mode, overrides) => {
			const { sent, coord, openIds } = open(overrides);
			coord.answerYolo("1");
			coord.answerAutoApprove("1");
			expect(sent).toEqual([]);
			expect(openIds()).toEqual(["r1"]);
		},
	);

	it("tell autopilot that the user is needed", () => {
		open({ autopilot: "a1" });
		expect(reportFailure).toHaveBeenCalledWith("1", {
			reason: expect.stringContaining("browser-request preview"),
		});
	});

	it.each([
		{ decision: "approve" },
		{ decision: "reject", reason: "no" },
		{ decision: "approve", answers: { result: "works" } },
		{
			decision: "approve",
			yolo: true,
			answers: { browserAnswer: "allow" },
		},
	])("refuse a decision that did not come from the pane: %j", (decision) => {
		const { sent, decide, openIds } = open();
		decide(decision);
		expect(sent).toEqual([]);
		expect(openIds()).toEqual(["r1"]);
	});

	it.each([
		{ decision: "approve", answers: { browserAnswer: "allow" } },
		{ decision: "approve", answers: { browserAnswer: "run" } },
		{ decision: "approve", answers: { browserAnswer: "allow-hour" } },
		{ decision: "reject", answers: { browserAnswer: "deny" } },
		{ decision: "reject", dismissed: true },
	])("pass the pane's %j on to the waiting command", (decision) => {
		const { sent, decide, openIds } = open();
		decide(decision);
		expect(sent).toEqual([
			expect.objectContaining({
				type: "pr-decision",
				requestId: "r1",
				...decision,
			}),
		]);
		expect(openIds()).toEqual([]);
	});

	it("take only a refusal for a sign-in, whose details never come this way", () => {
		const { sent, decide, openIds, session } = open();
		const [entry] = session.openPreviewEntries ?? [];
		entry.preview.body = JSON.stringify({
			prompt: "p1",
			wants: "sign in to github.com",
			browser: "agent",
			allowIn: "pane",
			signin: { request: "r", host: "github.com", fields: ["password"] },
		});
		decide({ decision: "approve", answers: { browserAnswer: "allow" } });
		expect(sent).toEqual([]);
		expect(openIds()).toEqual(["r1"]);
		decide({ decision: "reject", answers: { browserAnswer: "deny" } });
		expect(openIds()).toEqual([]);
	});

	it("stay open side by side and close when their command goes away", () => {
		const { set, coord, openIds, waiter } = open();
		set("r2");
		expect(openIds()).toEqual(["r2", "r1"]);
		coord.clearWaiter(waiter);
		expect(openIds()).toEqual([]);
	});

	it("keep their place over a daemon restart only when their command is run again", () => {
		const { session } = open();
		expect(persistedOpenPreviews(session)).toBeUndefined();
		session.deferredCommands = [
			{ argv: ["browser", "read"], cwd: "/repo", previewKey: "r1" },
		];
		expect(persistedOpenPreviews(session)).toEqual([{ previewKey: "r1" }]);
	});

	it.each([
		["done", undefined, []],
		["error", undefined, []],
		["waiting", undefined, ["r1"]],
		["done", daemonRestartInterruption(), ["r1"]],
	] as const)(
		"when the session is %s (interruption: %j) leave %j open",
		(status, interrupted, left) => {
			const { session, sent, openIds } = open({ status, interrupted });
			closeEndedSessionRequests(session);
			expect(openIds()).toEqual(left);
			expect(sent).toEqual(
				left.length > 0
					? []
					: [
							expect.objectContaining({
								dismissed: true,
								reason: "the session ended",
							}),
						],
			);
		},
	);
});
