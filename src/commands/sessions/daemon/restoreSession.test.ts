import { beforeEach, describe, expect, it, vi } from "vitest";
import { isPausePending } from "../../backlog/consumePause";
import { hasCodexRolloutSync } from "../shared/codex/hasCodexRolloutSync";
import { findTranscriptPathSync } from "../shared/findTranscriptPathSync";
import type { PersistedSession } from "./loadPersistedSessions";
import { restoreSession } from "./restoreSession";
import { spawnClaude } from "./spawnClaude";
import { spawnCodex } from "./spawnCodex";
import { spawnPty } from "./spawnPty";

vi.mock("./spawnClaude", () => ({
	spawnClaude: vi.fn(() => ({ fake: "pty" })),
}));

vi.mock("./spawnCodex", () => ({
	spawnCodex: vi.fn(() => ({ fake: "pty" })),
}));

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

vi.mock("./spawnPty", () => ({
	spawnPty: vi.fn(() => ({ fake: "pty" })),
}));

vi.mock("../shared/findTranscriptPathSync", () => ({
	findTranscriptPathSync: vi.fn(() => "/transcripts/found.jsonl"),
}));

vi.mock("../shared/codex/hasCodexRolloutSync", () => ({
	hasCodexRolloutSync: vi.fn(() => true),
}));

vi.mock("../../backlog/consumePause", () => ({
	isPausePending: vi.fn(() => false),
}));

vi.mock("./deriveRestoreStatus", () => ({
	deriveRestoreStatus: (p: PersistedSession) =>
		p.claudeSessionId === "asking-1"
			? "asking"
			: p.status === "running"
				? "running"
				: "waiting",
}));

const isPausePendingMock = isPausePending as unknown as ReturnType<
	typeof vi.fn
>;
const spawnClaudeMock = spawnClaude as unknown as ReturnType<typeof vi.fn>;
const spawnPtyMock = spawnPty as unknown as ReturnType<typeof vi.fn>;
const spawnCodexMock = spawnCodex as unknown as ReturnType<typeof vi.fn>;
const findTranscriptPathSyncMock =
	findTranscriptPathSync as unknown as ReturnType<typeof vi.fn>;
const hasCodexRolloutSyncMock = hasCodexRolloutSync as unknown as ReturnType<
	typeof vi.fn
>;

describe("restoreSession", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		findTranscriptPathSyncMock.mockReturnValue("/transcripts/found.jsonl");
		hasCodexRolloutSyncMock.mockReturnValue(true);
		isPausePendingMock.mockReturnValue(false);
	});

	it("keeps a pending pause alive when relaunching a backlog run, so Continue stays off", () => {
		isPausePendingMock.mockReturnValue(true);
		const persisted: PersistedSession = {
			name: "repo/Run backlog 295",
			commandType: "assist",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
			assistArgs: ["backlog", "run", "295"],
			activity: { kind: "backlog", itemId: 295, startedAt: 123 },
			autoAdvance: false,
		};

		const session = restoreSession("1", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "backlog", "run", "295", "--resume-session", "abc-123"],
			"/home/user/repo",
			"1",
			{ ASSIST_KEEP_PAUSE: "1" },
		);
		expect(session.autoAdvance).toBe(false);
	});

	it("respawns a claude session with a known sessionId via --resume", () => {
		const persisted: PersistedSession = {
			name: "repo/Fix the bug",
			commandType: "claude",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).toHaveBeenCalledWith({
			resumeSessionId: "abc-123",
			prompt:
				'<assist-restart killed="0">A restart interrupted this conversation. Continue from where you left off.</assist-restart>',
			cwd: "/home/user/repo",
			sessionId: "1",
		});
		expect(session.status).toBe("running");
		expect(session.restored).toBe(true);
		expect(session.claudeSessionId).toBe("abc-123");
		expect(session.name).toBe("repo/Fix the bug");
	});

	it("relaunches a never-prompted claude session fresh with the same sessionId when no transcript exists", () => {
		findTranscriptPathSyncMock.mockReturnValue(null);
		const persisted: PersistedSession = {
			name: "repo/Fix the bug",
			commandType: "claude",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).toHaveBeenCalledWith({
			claudeSessionId: "abc-123",
			cwd: "/home/user/repo",
			sessionId: "1",
		});
		expect(session.restored).toBe(true);
		expect(session.claudeSessionId).toBe("abc-123");
	});

	it("relaunches a backlog run via the assist wrapper, resuming the latest phase's session", () => {
		const persisted: PersistedSession = {
			name: "repo/Run backlog 295",
			commandType: "assist",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
			assistArgs: ["backlog", "run", "295"],
			activity: {
				kind: "backlog",
				itemId: 295,
				itemName: "Fix the thing",
				phase: 2,
				totalPhases: 3,
				startedAt: 5,
			},
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).not.toHaveBeenCalled();
		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "backlog", "run", "295", "--resume-session", "abc-123"],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.status).toBe("running");
		expect(session.restored).toBe(true);
		expect(session.commandType).toBe("assist");
		expect(session.claudeSessionId).toBe("abc-123");
		expect(session.assistArgs).toEqual(["backlog", "run", "295"]);
		expect(session.activity).toEqual({
			kind: "backlog",
			itemId: 295,
			itemName: "Fix the thing",
			phase: 2,
			totalPhases: 3,
			startedAt: 5,
		});
	});

	it("relaunches a backlog run without a resume flag when no sessionId was discovered", () => {
		const persisted: PersistedSession = {
			name: "repo/Run backlog 295",
			commandType: "assist",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			assistArgs: ["backlog", "run", "295"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "backlog", "run", "295"],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.status).toBe("running");
		expect(session.claudeSessionId).toBeUndefined();
	});

	it("relaunches a --once draft session via the wrapper so the done signal is rewatched", () => {
		const persisted: PersistedSession = {
			name: "repo/assist draft",
			commandType: "assist",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "draft-456",
			assistArgs: ["draft", "--once", "fix the thing"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).not.toHaveBeenCalled();
		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"assist",
				"draft",
				"--once",
				"fix the thing",
				"--resume-session",
				"draft-456",
			],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.status).toBe("running");
		expect(session.restored).toBe(true);
		expect(session.commandType).toBe("assist");
	});

	it("relaunches a --once refine session via the wrapper", () => {
		const persisted: PersistedSession = {
			name: "repo/assist refine 254",
			commandType: "assist",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "refine-789",
			assistArgs: ["refine", "254", "--once"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "refine", "254", "--once", "--resume-session", "refine-789"],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.status).toBe("running");
	});

	const codexRefine = (): PersistedSession => ({
		name: "repo/assist refine a667",
		commandType: "assist",
		harness: "codex",
		status: "running",
		cwd: "/home/user/repo",
		startedAt: 123,
		harnessSessionId: "codex-conv",
		assistArgs: ["refine", "--once", "--harness", "codex", "a667"],
	});

	it("relaunches a codex --once wrapper resuming its bound codex conversation", () => {
		restoreSession("1", codexRefine());

		expect(hasCodexRolloutSyncMock).toHaveBeenCalledWith("codex-conv");
		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"assist",
				"refine",
				"--once",
				"--harness",
				"codex",
				"a667",
				"--resume-session",
				"codex-conv",
			],
			"/home/user/repo",
			"1",
			undefined,
		);
	});

	it("shows a resumed codex wrapper no restart notice", () => {
		expect(restoreSession("1", codexRefine()).scrollback).toBe("");
	});

	it("tells the restored terminal why a pi wrapper relaunched without its conversation", () => {
		const session = restoreSession("1", {
			name: "repo/assist refine a42",
			commandType: "assist",
			harness: "pi",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			assistArgs: ["refine", "--once", "--harness", "pi", "a42"],
		});

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "refine", "--once", "--harness", "pi", "a42"],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.scrollback).toContain(
			"Restarted without the previous conversation: pi sessions cannot be resumed yet",
		);
	});

	it("relaunches a codex backlog run resuming its bound codex conversation", () => {
		restoreSession("1", {
			...codexRefine(),
			assistArgs: ["backlog", "run", "295", "--harness", "codex"],
		});

		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"assist",
				"backlog",
				"run",
				"295",
				"--harness",
				"codex",
				"--resume-session",
				"codex-conv",
			],
			"/home/user/repo",
			"1",
			undefined,
		);
	});

	it("nudges a running codex --once wrapper killed by a daemon restart", () => {
		const session = restoreSession("1", {
			...codexRefine(),
			interrupted: { reason: "daemon-restart", at: 1 },
		});

		const env = spawnPtyMock.mock.calls[0][3];
		expect(env.ASSIST_RESUME_IDLE).toBeUndefined();
		expect(env.ASSIST_RESUME_PROMPT).toContain("daemon restarted");
		expect(session.status).toBe("running");
	});

	it("keeps an idle codex --once wrapper idle after a daemon restart", () => {
		const session = restoreSession("1", {
			...codexRefine(),
			status: "waiting",
			interrupted: { reason: "daemon-restart", at: 1 },
		});

		expect(spawnPtyMock.mock.calls[0][3]).toEqual({ ASSIST_RESUME_IDLE: "1" });
		expect(session.status).toBe("waiting");
	});

	const plainCodex = (status: "running" | "waiting"): PersistedSession => ({
		name: "repo/codex",
		commandType: "claude",
		harness: "codex",
		status,
		cwd: "/home/user/repo",
		startedAt: 123,
		harnessSessionId: "codex-conv",
		interrupted: { reason: "daemon-restart", at: 1 },
	});

	it("nudges a running plain codex session killed by a daemon restart", () => {
		const session = restoreSession("1", plainCodex("running"));

		expect(spawnCodexMock).toHaveBeenCalledWith(
			expect.objectContaining({
				resumeSessionId: "codex-conv",
				prompt: expect.stringContaining("daemon restarted"),
			}),
		);
		expect(session.status).toBe("running");
	});

	it("resumes an idle plain codex session without a nudge", () => {
		const session = restoreSession("1", plainCodex("waiting"));

		expect(spawnCodexMock).toHaveBeenCalledWith(
			expect.objectContaining({
				resumeSessionId: "codex-conv",
				prompt: undefined,
			}),
		);
		expect(session.status).toBe("waiting");
	});

	it("re-runs a codex --once wrapper from its original prompt when no rollout exists", () => {
		hasCodexRolloutSyncMock.mockReturnValue(false);

		restoreSession("1", codexRefine());

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "refine", "--once", "--harness", "codex", "a667"],
			"/home/user/repo",
			"1",
			undefined,
		);
	});

	it("reopens an idle backlog run as waiting, signalling the wrapper to skip the nudge", () => {
		const persisted: PersistedSession = {
			name: "repo/Run backlog 295",
			commandType: "assist",
			status: "waiting",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
			assistArgs: ["backlog", "run", "295"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "backlog", "run", "295", "--resume-session", "abc-123"],
			"/home/user/repo",
			"1",
			{ ASSIST_RESUME_IDLE: "1" },
		);
		expect(session.status).toBe("waiting");
		expect(session.runningSince).toBeNull();
		expect(session.restored).toBe(true);
	});

	it("reopens an idle interactive claude session as waiting with no resume nudge", () => {
		const persisted: PersistedSession = {
			name: "repo/Fix the bug",
			commandType: "claude",
			status: "waiting",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).toHaveBeenCalledWith({
			resumeSessionId: "abc-123",
			prompt: undefined,
			cwd: "/home/user/repo",
			sessionId: "1",
		});
		expect(session.status).toBe("waiting");
		expect(session.runningSince).toBeNull();
	});

	it("nudges a --once wrapper session left on an unanswered AskUserQuestion to ask it again", () => {
		const persisted: PersistedSession = {
			name: "repo/assist draft",
			commandType: "assist",
			status: "waiting",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "asking-1",
			assistArgs: ["draft", "--once", "fix the thing"],
		};

		const session = restoreSession("1", persisted);

		const env = spawnPtyMock.mock.calls[0][3];
		expect(env.ASSIST_RESUME_IDLE).toBeUndefined();
		expect(env.ASSIST_RESUME_PROMPT).toContain(
			"Ask the same question again with AskUserQuestion",
		);
		expect(session.status).toBe("running");
	});

	it("nudges an interactive claude session left on an unanswered AskUserQuestion to ask it again", () => {
		const persisted: PersistedSession = {
			name: "repo/Fix the bug",
			commandType: "claude",
			status: "waiting",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "asking-1",
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).toHaveBeenCalledWith(
			expect.objectContaining({
				resumeSessionId: "asking-1",
				prompt: expect.stringContaining(
					"Ask the same question again with AskUserQuestion",
				),
			}),
		);
		expect(session.status).toBe("running");
	});

	it("restores a --once wrapper session with no recorded status as waiting, not nudged", () => {
		const persisted: PersistedSession = {
			name: "repo/assist draft",
			commandType: "assist",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "draft-456",
			assistArgs: ["draft", "--once", "fix the thing"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"assist",
				"draft",
				"--once",
				"fix the thing",
				"--resume-session",
				"draft-456",
			],
			"/home/user/repo",
			"1",
			{ ASSIST_RESUME_IDLE: "1" },
		);
		expect(session.status).toBe("waiting");
		expect(session.runningSince).toBeNull();
	});

	it("restores an interactive claude session with no recorded status as waiting, not nudged", () => {
		const persisted: PersistedSession = {
			name: "repo/Fix the bug",
			commandType: "claude",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).toHaveBeenCalledWith({
			resumeSessionId: "abc-123",
			prompt: undefined,
			cwd: "/home/user/repo",
			sessionId: "1",
		});
		expect(session.status).toBe("waiting");
		expect(session.runningSince).toBeNull();
	});

	it("re-runs a --once launch killed before its transcript existed, from its stored args", () => {
		findTranscriptPathSyncMock.mockReturnValue(null);
		const persisted: PersistedSession = {
			name: "repo/assist draft",
			commandType: "assist",
			cwd: "/home/user/repo",
			startedAt: 123,
			assistArgs: ["draft", "--once", "fix the thing"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).not.toHaveBeenCalled();
		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "draft", "--once", "fix the thing"],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.status).toBe("running");
		expect(session.restored).toBe(true);
		expect(session.name).toBe("repo/assist draft");
		expect(session.assistArgs).toEqual(["draft", "--once", "fix the thing"]);
	});

	it("re-runs a --once launch whose recorded conversation was never written", () => {
		findTranscriptPathSyncMock.mockReturnValue(null);
		const persisted: PersistedSession = {
			name: "repo/assist draft",
			commandType: "assist",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "draft-456",
			assistArgs: ["draft", "--once", "fix the thing"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "draft", "--once", "fix the thing"],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.status).toBe("running");
		expect(session.restored).toBe(true);
	});

	it("re-runs a backlog run whose recorded phase conversation was never written", () => {
		findTranscriptPathSyncMock.mockReturnValue(null);
		const persisted: PersistedSession = {
			name: "repo/Run backlog 295",
			commandType: "assist",
			status: "waiting",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "abc-123",
			assistArgs: ["backlog", "run", "295"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "backlog", "run", "295"],
			"/home/user/repo",
			"1",
			undefined,
		);
		expect(session.status).toBe("running");
	});

	it("returns an error session for a claude session without a sessionId", () => {
		const persisted: PersistedSession = {
			name: "repo/Session 1",
			commandType: "claude",
			cwd: "/home/user/repo",
			startedAt: 123,
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).not.toHaveBeenCalled();
		expect(session.status).toBe("error");
		expect(session.restored).toBe(false);
		expect(session.pty).toBeNull();
		expect(session.error).toBeTruthy();
	});

	it("resumes an assist session with a discovered claude sessionId", () => {
		const persisted: PersistedSession = {
			name: "repo/assist draft",
			commandType: "assist",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			claudeSessionId: "draft-456",
			assistArgs: ["draft"],
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).toHaveBeenCalledWith({
			resumeSessionId: "draft-456",
			prompt:
				'<assist-restart killed="0">A restart interrupted this conversation. Continue from where you left off.</assist-restart>',
			cwd: "/home/user/repo",
			sessionId: "1",
		});
		expect(session.status).toBe("running");
		expect(session.restored).toBe(true);
		expect(session.commandType).toBe("assist");
		expect(session.assistArgs).toEqual(["draft"]);
	});

	it("relaunches an interrupted `assist review --high-level` with no conversation instead of restoring it as done", () => {
		findTranscriptPathSyncMock.mockReturnValue(undefined);
		const persisted: PersistedSession = {
			name: "repo/assist review",
			commandType: "assist",
			status: "running",
			cwd: "/home/user/repo",
			startedAt: 123,
			assistArgs: ["review", "--high-level", "1458"],
		};

		const session = restoreSession("3", persisted);

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["assist", "review", "--high-level", "1458"],
			"/home/user/repo",
			"3",
			undefined,
		);
		expect(session.status).not.toBe("done");
		expect(session.status).toBe("running");
		expect(session.assistArgs).toEqual(["review", "--high-level", "1458"]);
	});

	it("returns a cleanly completed card for a restored update session", () => {
		const persisted: PersistedSession = {
			name: "assist update",
			commandType: "assist",
			cwd: "/home/user/repo",
			startedAt: 123,
			assistArgs: ["update"],
		};

		const session = restoreSession("4", persisted);

		expect(spawnClaudeMock).not.toHaveBeenCalled();
		expect(spawnPtyMock).not.toHaveBeenCalled();
		expect(session.status).toBe("done");
		expect(session.restored).toBeUndefined();
		expect(session.pty).toBeNull();
		expect(session.startedAt).toBe(123);
	});

	it("shows a restored update session's persisted output", () => {
		const session = restoreSession("4", {
			name: "assist update",
			commandType: "assist",
			cwd: "/home/user/repo",
			startedAt: 123,
			assistArgs: ["update"],
			output: "Restarting sessions daemon…\r\n",
		});

		expect(session.status).toBe("done");
		expect(session.scrollback).toBe("Restarting sessions daemon…\r\n");
	});

	it("ignores persisted output for other restored kinds", () => {
		const session = restoreSession("5", {
			name: "repo-2",
			commandType: "claude",
			status: "stopped",
			cwd: "/home/user/repo-2",
			startedAt: 123,
			output: "stale",
		});

		expect(session.scrollback).toBe("");
	});

	it("brings a stopped card back pty-less, still holding its unlanded work", () => {
		const persisted: PersistedSession = {
			name: "repo-2",
			commandType: "claude",
			status: "stopped",
			cwd: "/home/user/repo-2",
			startedAt: 123,
			undurable: { reason: "unpushed commits", removesTree: true },
		};

		const session = restoreSession("1", persisted);

		expect(spawnClaudeMock).not.toHaveBeenCalled();
		expect(spawnPtyMock).not.toHaveBeenCalled();
		expect(session.status).toBe("stopped");
		expect(session.pty).toBeNull();
		expect(session.undurable).toEqual({
			reason: "unpushed commits",
			removesTree: true,
		});
	});

	it("returns a not-restored stub for a run session, keeping retry args", () => {
		const persisted: PersistedSession = {
			name: "repo/run: build",
			commandType: "run",
			cwd: "/home/user/repo",
			startedAt: 123,
			runName: "build",
			runArgs: ["--watch"],
		};

		const session = restoreSession("2", persisted);

		expect(spawnClaudeMock).not.toHaveBeenCalled();
		expect(session.status).toBe("done");
		expect(session.restored).toBe(false);
		expect(session.runName).toBe("build");
		expect(session.runArgs).toEqual(["--watch"]);
		expect(session.startedAt).toBe(123);
	});

	it("carries the persisted launcher id onto a restored run session", () => {
		const persisted: PersistedSession = {
			name: "repo/run: start:dev",
			commandType: "run",
			cwd: "/home/user/repo",
			startedAt: 123,
			runName: "start:dev",
			runArgs: [],
			launchedFrom: "7",
		};

		const session = restoreSession("2", persisted);

		expect(session.launchedFrom).toBe("7");
	});
});
