import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { Session } from "./createSession";
import { type RewindDeps, rewindSession } from "./rewindSession";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function setup(overrides: Partial<RewindDeps> = {}) {
	const session = makeSession({
		id: "4",
		status: "running",
		harness: "claude-sdk",
		cwd: "/repo",
		claudeSessionId: "old",
		sdkQueued: ["queued"],
	});
	const deps: RewindDeps = {
		fork: vi.fn(async () => ({ sessionId: "forked" })),
		bind: vi.fn((s: Session, id: string) => {
			s.claudeSessionId = id;
		}),
		halt: vi.fn(async () => {}),
		resumable: vi.fn((s: Session) => s.claudeSessionId),
		restart: vi.fn(() => ({ ok: true })),
		...overrides,
	};
	return { session, deps };
}

describe("rewindSession", () => {
	it("forks up to the rewind point, binds the fork, clears the queue and restarts", async () => {
		const { session, deps } = setup();
		const bound = vi.fn();
		deps.restart = vi.fn(() => {
			bound(session.claudeSessionId);
			return { ok: true };
		});
		await expect(rewindSession(session, "r2", deps)).resolves.toEqual({
			ok: true,
		});
		expect(deps.fork).toHaveBeenCalledWith("old", {
			dir: "/repo",
			upToMessageId: "r2",
		});
		expect(bound).toHaveBeenCalledWith("forked");
		expect(session.sdkQueued).toBeUndefined();
		expect(deps.restart).toHaveBeenCalledWith("4");
	});

	it("forks before halting the running turn", async () => {
		const order: string[] = [];
		const { session, deps } = setup({
			halt: vi.fn(async () => {
				order.push("halt");
			}),
			fork: vi.fn(async () => {
				order.push("fork");
				return { sessionId: "forked" };
			}),
		});
		await rewindSession(session, "r2", deps);
		expect(order).toEqual(["fork", "halt"]);
		expect(deps.halt).toHaveBeenCalledWith(session);
	});

	it("rebinds the previous conversation without restarting when the fork isn't resumable", async () => {
		const { session, deps } = setup({ resumable: vi.fn(() => undefined) });
		const result = await rewindSession(session, "r2", deps);
		expect(result).toEqual({
			ok: false,
			reason: "the forked conversation forked isn't resumable",
		});
		expect(session.claudeSessionId).toBe("old");
		expect(session.sdkQueued).toEqual(["queued"]);
		expect(deps.restart).not.toHaveBeenCalled();
	});

	it("leaves the session on its conversation when the fork fails", async () => {
		const { session, deps } = setup({
			fork: vi.fn(async () => {
				throw new Error("Message r2 not found");
			}),
		});
		const result = await rewindSession(session, "r2", deps);
		expect(result).toEqual({
			ok: false,
			reason: "couldn't fork the conversation: Message r2 not found",
		});
		expect(deps.bind).not.toHaveBeenCalled();
		expect(deps.halt).not.toHaveBeenCalled();
		expect(deps.restart).not.toHaveBeenCalled();
		expect(session.claudeSessionId).toBe("old");
		expect(session.sdkQueued).toEqual(["queued"]);
	});

	it("rebinds the previous conversation when the restart is refused", async () => {
		const { session, deps } = setup({
			restart: vi.fn(() => ({ ok: false, reason: "no resumable command" })),
		});
		const result = await rewindSession(session, "r2", deps);
		expect(result).toEqual({ ok: false, reason: "no resumable command" });
		expect(session.claudeSessionId).toBe("old");
	});

	it("refuses sessions that are not Claude SDK sessions", async () => {
		const { session, deps } = setup();
		session.harness = "claude";
		const result = await rewindSession(session, "r2", deps);
		expect(result.ok).toBe(false);
		expect(deps.fork).not.toHaveBeenCalled();
	});
});
