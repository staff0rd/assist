import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { NewSessionDetails } from "../shared/newSessionDetailsSchema";
import type { Session } from "./createSession";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const chosen = {
	yolo: false,
	autoStart: true,
	startOn: { node: "win", cwd: String.raw`C:\git\target` },
	harness: "codex",
};

function setup() {
	const sessions = new Map<string, Session>(
		["1", "2"].map((id) => [id, makeSession({ id })]),
	);
	const coord = new PrPreviewCoordinator(sessions, vi.fn());
	const open = (
		requestId: string,
		{
			sessionId = "1",
			...details
		}: Partial<NewSessionDetails> & { sessionId?: string } = {},
	) => {
		coord.set(
			{ send: vi.fn() },
			{
				sessionId,
				requestId,
				title: "New session",
				body: "Fix the thing",
				prNumber: null,
				kind: "new-session",
				previewKey: "bug target",
				newSession: { type: "bug", repo: "target", yolo: true, ...details },
			},
		);
		return sessions
			.get(sessionId)
			?.openPreviewEntries?.find((e) => e.preview.requestId === requestId)
			?.preview.newSession?.settings;
	};
	const decide = (
		requestId: string,
		decision: string,
		more: Record<string, unknown> = { newSession: chosen },
	) => coord.decide({ sessionId: "1", requestId, decision, ...more });
	const choose = (requestId: string, settings: unknown = chosen) =>
		coord.chooseSettings({ sessionId: "1", requestId, settings });
	return { open, decide, choose };
}

describe("a new session preview's settings", () => {
	it("are absent until some are chosen", () => {
		expect(setup().open("r1")).toBeUndefined();
	});

	it("are kept for the preview that follows a rejection", () => {
		const { open, decide } = setup();
		open("r1");
		decide("r1", "reject");
		expect(open("r2")).toEqual(chosen);
	});

	it("are kept when the preview is replaced before a decision", () => {
		const { open, choose } = setup();
		open("r1");
		choose("r1");
		expect(open("r2")).toEqual(chosen);
	});

	it.each([
		["repo", { repo: "other" }],
		["session type", { type: "draft" as const }],
		["agent session", { sessionId: "2" }],
	])("are not picked up by a different %s", (_, other) => {
		const { open, decide } = setup();
		open("r1");
		decide("r1", "reject");
		expect(open("r2", other)).toBeUndefined();
		expect(open("r3")).toEqual(chosen);
	});

	it.each([{ newSession: chosen }, {}])(
		"are cleared by an approval sending %j",
		(more) => {
			const { open, choose, decide } = setup();
			open("r1");
			choose("r1");
			decide("r1", "approve", more);
			expect(open("r2")).toBeUndefined();
		},
	);

	it("ignore a choice from a preview no longer open, or one it cannot read", () => {
		const { open, choose, decide } = setup();
		open("r1");
		choose("r1", { yolo: "yes" });
		decide("r1", "approve");
		choose("r1");
		expect(open("r2")).toBeUndefined();
	});
});
