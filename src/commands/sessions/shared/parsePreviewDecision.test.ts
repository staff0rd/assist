import { describe, expect, it } from "vitest";
import { parsePreviewDecision } from "./parsePreviewDecision";

const line = (msg: object) => JSON.stringify(msg);

const decision = (extra: object = {}) =>
	line({
		type: "pr-decision",
		requestId: "r1",
		decision: "approve",
		...extra,
	});

function parsed(extra: object = {}) {
	const incoming = parsePreviewDecision(decision(extra), "r1");
	if (incoming?.kind !== "decision") throw new Error("expected a decision");
	return incoming.decision;
}

describe("parsePreviewDecision", () => {
	it("ignores a decision for another request", () => {
		expect(parsePreviewDecision(decision(), "r2")).toBeNull();
	});

	it("ignores a line that is not JSON", () => {
		expect(parsePreviewDecision("not json", "r1")).toBeNull();
	});

	it("surfaces a pr-preview error", () => {
		expect(
			parsePreviewDecision(
				line({ type: "error", message: "pr-preview blew up" }),
				"r1",
			),
		).toEqual({ kind: "error", message: "pr-preview blew up" });
	});

	it("reads a supersede of this request", () => {
		expect(
			parsePreviewDecision(
				line({ type: "pr-superseded", requestId: "r1", supersededBy: "r2" }),
				"r1",
			),
		).toEqual({ kind: "superseded" });
	});

	it("reads the title of the preview this request replaced", () => {
		expect(
			parsePreviewDecision(
				line({ type: "pr-preview-replaced", requestId: "r1", title: "Plan" }),
				"r1",
			),
		).toEqual({ kind: "replaced", title: "Plan" });
	});

	it("ignores a supersede of another request", () => {
		expect(
			parsePreviewDecision(
				line({ type: "pr-superseded", requestId: "r0" }),
				"r1",
			),
		).toBeNull();
	});

	it("reads the reviewer's chain toggles", () => {
		expect(parsed({ reviewAfter: true, announceAfter: false })).toMatchObject({
			decision: "approve",
			reviewAfter: true,
			announceAfter: false,
		});
	});

	it("reads a new session's settings, dropping malformed ones", () => {
		const newSession = {
			yolo: false,
			autoStart: true,
			startOn: { node: "win", cwd: "/win/target" },
			harness: "codex" as const,
		};
		expect(parsed({ newSession }).newSession).toEqual(newSession);
		expect(
			parsed({ newSession: { ...newSession, harness: "nope" } }).newSession,
		).toEqual({ ...newSession, harness: undefined });
		expect(parsed({ newSession: { yolo: "no" } }).newSession).toBeUndefined();
		expect(parsed().newSession).toBeUndefined();
	});

	it("reads the also-to-channel choice, leaving it unset when none was sent", () => {
		expect(parsed({ alsoToChannel: true }).alsoToChannel).toBe(true);
		expect(parsed({ alsoToChannel: false }).alsoToChannel).toBe(false);
		expect(parsed().alsoToChannel).toBeUndefined();
	});

	it("reads autostart only when it is exactly true", () => {
		expect(parsed({ autostart: true }).autostart).toBe(true);
		expect(parsed({ autostart: "yes" }).autostart).toBe(false);
		expect(parsed().autostart).toBe(false);
	});

	it("keeps an explicit startYolo false distinct from an absent one", () => {
		const started = (startYolo?: unknown) =>
			parsed({ autostart: true, startYolo }).startYolo;
		expect(started(true)).toBe(true);
		expect(started(false)).toBe(false);
		expect(started()).toBeUndefined();
		expect(started("yes")).toBeUndefined();
		expect(parsed({ startYolo: true }).startYolo).toBeUndefined();
	});

	it("reads dismissed only when it is exactly true", () => {
		expect(parsed({ dismissed: true }).dismissed).toBe(true);
		expect(parsed({ dismissed: "yes" }).dismissed).toBe(false);
		expect(parsed().dismissed).toBe(false);
	});

	describe("the selection field", () => {
		it("round-trips a picked anchor pair", () => {
			expect(
				parsed({ selection: { topLeft: "a1", bottomRight: "b2" } }).selection,
			).toEqual({ topLeft: "a1", bottomRight: "b2" });
		});

		it("is undefined when a client sends no selection", () => {
			expect(parsed().selection).toBeUndefined();
		});

		it("is undefined when either id is missing", () => {
			expect(
				parsed({ selection: { topLeft: "a1" } }).selection,
			).toBeUndefined();
			expect(
				parsed({ selection: { bottomRight: "b2" } }).selection,
			).toBeUndefined();
		});

		it("is undefined when the field is not an object", () => {
			expect(parsed({ selection: "a1,b2" }).selection).toBeUndefined();
		});
	});

	describe("the draft field", () => {
		it("reads an explicit true", () => {
			expect(parsed({ draft: true }).draft).toBe(true);
		});

		it("reads an explicit false rather than treating it as absent", () => {
			expect(parsed({ draft: false }).draft).toBe(false);
		});

		it("is undefined when a client sends no draft field", () => {
			expect(parsed().draft).toBeUndefined();
		});

		it("is undefined when the field is not a boolean", () => {
			expect(parsed({ draft: "yes" }).draft).toBeUndefined();
		});
	});
});
