import { describe, expect, it, vi } from "vitest";

vi.mock("./sdk/claude/spawnClaudeSdk", () => ({
	spawnClaudeSdk: vi.fn(() => ({ sdk: {} })),
}));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./hasTranscriptOnDisk", () => ({
	hasTranscriptOnDisk: vi.fn(() => true),
}));

import { makeSession } from "../../../test/mothers/makeSession";
import type { Session } from "./createSession";
import { restoreBase } from "./restoreBase";
import { restoreInteractiveSession } from "./restoreInteractiveSession";
import { rewindSession } from "./rewindSession";
import { spawnClaudeSdk } from "./sdk/claude/spawnClaudeSdk";
import { toPersistedSession } from "./toPersistedSession";

describe("a daemon restart after a rewind", () => {
	it("resumes the forked conversation, not the one it was forked from", async () => {
		const session = makeSession({
			id: "4",
			status: "waiting",
			harness: "claude-sdk",
			cwd: "/repo",
			claudeSessionId: "old",
		});
		await rewindSession(session, "r2", {
			fork: async () => ({ sessionId: "forked" }),
			bind: (s: Session, id: string) => {
				s.claudeSessionId = id;
			},
			halt: async () => {},
			resumable: (s) => s.claudeSessionId,
			restart: () => ({ ok: true }),
		});
		const persisted = toPersistedSession(session);
		restoreInteractiveSession(
			"4",
			persisted,
			restoreBase("4", persisted),
			"waiting",
		);
		expect(spawnClaudeSdk).toHaveBeenCalledWith(
			expect.objectContaining({ resumeId: "forked" }),
		);
	});
});
