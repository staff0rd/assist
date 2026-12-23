import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { handleSetStatus } from "./handleSetStatus";
import { restoreBase } from "./restoreBase";
import type { SessionManager } from "./SessionManager";
import { toPersistedSession } from "./toPersistedSession";
import type { Session } from "./types";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function report(session: Session, source: string) {
	const send = vi.fn();
	const update = vi.fn();
	const m = {
		links: { route: () => false },
		setStatus: vi.fn(),
		session: () => session,
		update,
	} as unknown as SessionManager;
	handleSetStatus({ send }, m, {
		sessionId: session.id,
		status: "running",
		source,
		ack: true,
	});
	return { ack: JSON.parse(send.mock.calls[0][0]), update };
}

describe("handleSetStatus closed preview notes", () => {
	it("hands held notes to the next submitted prompt once", () => {
		const session = makeSession({
			closedPreviewNotes: ["Plan closed", "PR closed"],
		});

		expect(report(session, "pretool").ack.promptContext).toBeUndefined();
		const first = report(session, "prompt");

		expect(first.ack).toEqual({
			type: "ack",
			sessionId: "1",
			promptContext: "Plan closed\nPR closed",
		});
		expect(first.update).toHaveBeenCalled();
		expect(report(session, "prompt").ack.promptContext).toBeUndefined();
	});

	it("still hands them over after a daemon restart", () => {
		const saved = toPersistedSession(
			makeSession({ closedPreviewNotes: ["Plan closed"] }),
		);
		const restored = makeSession(restoreBase("1", saved));

		expect(report(restored, "prompt").ack.promptContext).toBe("Plan closed");
	});
});
