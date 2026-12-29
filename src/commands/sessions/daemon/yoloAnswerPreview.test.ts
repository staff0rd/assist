import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionClient } from "./broadcast";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { setYolo } from "./setYolo";

const yolo = vi.hoisted(() => ({ on: true }));
vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => yolo.on }));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function makeClient(): SessionClient & { sent: Record<string, unknown>[] } {
	const sent: Record<string, unknown>[] = [];
	return { sent, send: (data: string) => sent.push(JSON.parse(data)) };
}

function question(label: string, other: string, multiSelect = false) {
	return {
		question: `Pick ${label}?`,
		header: "Pick",
		multiSelect,
		options: [
			{ label, description: "" },
			{ label: other, description: "" },
		],
	};
}

function preview(questions: unknown[], kind = "question") {
	return {
		type: "pr-preview",
		sessionId: "1",
		requestId: "r1",
		title: "Question",
		body: JSON.stringify({ questions }),
		prNumber: null,
		kind,
	};
}

function run(
	d: Record<string, unknown>,
	yoloSession = false,
	reviewStarted = false,
) {
	const session = makeSession({
		id: "1",
		cwd: "/repo",
		...(yoloSession && { yolo: true }),
		...(reviewStarted && { reviewStarted: true }),
	});
	const coord = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
	const waiter = makeClient();
	coord.set(waiter, d);
	return { session, waiter, coord };
}

describe("yoloAnswerPreview", () => {
	beforeEach(() => {
		yolo.on = true;
	});

	it("answers every question with its Recommended option", () => {
		const { session, waiter } = run(
			preview([
				question("A (Recommended)", "B"),
				question("C", "D (Recommended)"),
			]),
		);
		expect(session.openPreviewEntries?.[0]?.preview).toBeUndefined();
		expect(waiter.sent).toEqual([
			expect.objectContaining({
				type: "pr-decision",
				requestId: "r1",
				decision: "approve",
				yolo: true,
				answers: {
					"Pick A (Recommended)?": "A (Recommended)",
					"Pick C?": "D (Recommended)",
				},
			}),
		]);
	});

	it("leaves a form with a multi-select question for the user", () => {
		const { session, waiter } = run(
			preview([
				question("A (Recommended)", "B"),
				question("C (Recommended)", "D", true),
			]),
		);
		expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
		expect(waiter.sent).toEqual([]);
	});

	it("leaves a form with a question lacking a Recommended option for the user", () => {
		const { session, waiter } = run(
			preview([question("A (Recommended)", "B"), question("C", "D")]),
		);
		expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
		expect(waiter.sent).toEqual([]);
	});

	it("does nothing when yolo is off", () => {
		yolo.on = false;
		const { session, waiter } = run(
			preview([question("A (Recommended)", "B")]),
		);
		expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
		expect(waiter.sent).toEqual([]);
	});

	it("answers for a yolo session when yolo is off for the repo", () => {
		yolo.on = false;
		const { session, waiter } = run(
			preview([question("A (Recommended)", "B")]),
			true,
		);
		expect(session.openPreviewEntries?.[0]?.preview).toBeUndefined();
		expect(waiter.sent).toEqual([
			expect.objectContaining({
				type: "pr-decision",
				yolo: true,
				answers: { "Pick A (Recommended)?": "A (Recommended)" },
			}),
		]);
	});

	it("answers with an option marked recommended in its description", () => {
		const { session, waiter } = run(
			preview([
				{
					header: "Call sign",
					question: "Which call sign should the new agent register under?",
					multiSelect: false,
					options: [
						{
							label: "TUSK-4",
							description: "Continues the TUSK family (recommended)",
						},
						{ label: "TUSK-1", description: "Reuse TUSK-1's name" },
					],
				},
			]),
			true,
		);
		expect(session.openPreviewEntries?.[0]?.preview).toBeUndefined();
		expect(waiter.sent).toEqual([
			expect.objectContaining({
				type: "pr-decision",
				yolo: true,
				answers: {
					"Which call sign should the new agent register under?": "TUSK-4",
				},
			}),
		]);
	});

	it("answers a pending question once the session is switched to yolo", () => {
		yolo.on = false;
		const { session, waiter, coord } = run(
			preview([question("A (Recommended)", "B")]),
		);
		expect(waiter.sent).toEqual([]);
		session.yolo = true;
		coord.answerYolo("1");
		expect(session.openPreviewEntries?.[0]?.preview).toBeUndefined();
		expect(waiter.sent).toEqual([
			expect.objectContaining({
				type: "pr-decision",
				yolo: true,
				answers: { "Pick A (Recommended)?": "A (Recommended)" },
			}),
		]);
	});

	it("leaves a pending question alone when the session is switched off yolo", () => {
		const { session, waiter, coord } = run(preview([question("C", "D")]));
		session.yolo = false;
		coord.answerYolo("1");
		expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
		expect(waiter.sent).toEqual([]);
	});

	it("ignores non-question previews", () => {
		const { session, waiter } = run(
			preview([question("A (Recommended)", "B")], "ask"),
		);
		expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
		expect(waiter.sent).toEqual([]);
	});

	describe("checks", () => {
		function check() {
			return {
				...preview([], "check"),
				title: "Check",
				body: JSON.stringify({
					title: "It works",
					steps: ["Do it"],
				}),
			};
		}

		it("leaves a check outside Review for the user, even in yolo", () => {
			const { session, waiter } = run(check());
			expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
			expect(waiter.sent).toEqual([]);
		});

		it("marks a Review-phase check Works", () => {
			const { session, waiter } = run(check(), false, true);
			expect(session.openPreviewEntries?.[0]?.preview).toBeUndefined();
			expect(waiter.sent).toEqual([
				expect.objectContaining({
					type: "pr-decision",
					decision: "approve",
					yolo: true,
					answers: { result: "works" },
				}),
			]);
		});

		it("leaves a later Review-phase check for the user once the session is switched off yolo", () => {
			const session = makeSession({
				id: "1",
				cwd: "/repo",
				yolo: true,
				reviewStarted: true,
			});
			const coord = new PrPreviewCoordinator(
				new Map([["1", session]]),
				vi.fn(),
			);
			setYolo(new Map([["1", session]]), "1", false);
			const waiter = makeClient();
			coord.set(waiter, check());
			expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
			expect(waiter.sent).toEqual([]);
		});

		it("leaves a Review-phase check for the user when yolo is off", () => {
			yolo.on = false;
			const { session, waiter } = run(check(), false, true);
			expect(session.openPreviewEntries?.[0]?.preview?.requestId).toBe("r1");
			expect(waiter.sent).toEqual([]);
		});
	});
});
