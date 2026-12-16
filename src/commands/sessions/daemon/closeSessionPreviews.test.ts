import { describe, expect, it } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { PrPreview } from "../shared/SessionInfoBase";
import type { SessionClient } from "./broadcast";
import { closeSessionPreviews } from "./closeSessionPreviews";

function makeClient(): SessionClient & { sent: Record<string, unknown>[] } {
	const sent: Record<string, unknown>[] = [];
	return { sent, send: (data: string) => sent.push(JSON.parse(data)) };
}

function preview(requestId: string, kind: PrPreview["kind"]): PrPreview {
	return { requestId, kind, title: "t", body: "b", prNumber: null };
}

const dismissal = (requestId: string) => ({
	type: "pr-decision",
	requestId,
	decision: "reject",
	reason: "session dismissed",
	dismissed: true,
});

describe("closeSessionPreviews", () => {
	it("rejects every open preview so each waiter exits, and clears the show", () => {
		const session = makeSession({ id: "1" });
		const first = makeClient();
		const second = makeClient();
		session.openPreviewEntries = [
			{ preview: preview("r2", "question"), waiter: second },
			{ preview: preview("r1", "ask"), waiter: first },
		];
		session.pendingShow = preview("s1", "show");

		const closed = closeSessionPreviews(session, "session dismissed");

		expect(closed).toBe(true);
		expect(first.sent).toEqual([dismissal("r1")]);
		expect(second.sent).toEqual([dismissal("r2")]);
		expect(session.openPreviewEntries).toBeUndefined();
		expect(session.pendingShow).toBeUndefined();
	});

	it("clears a show preview without messaging anyone", () => {
		const session = makeSession({ id: "1" });
		session.pendingShow = preview("s1", "show");

		expect(closeSessionPreviews(session, "session dismissed")).toBe(true);
		expect(session.pendingShow).toBeUndefined();
	});

	it("reports nothing closed when no preview is open", () => {
		const session = makeSession({ id: "1" });

		expect(closeSessionPreviews(session, "session dismissed")).toBe(false);
	});
});
