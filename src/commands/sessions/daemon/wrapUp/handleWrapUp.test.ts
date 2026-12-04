import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../../test/mothers/makeSession";
import type { SessionManager } from "../SessionManager";
import type { Session } from "../types";
import { toSessionInfo } from "../toSessionInfo";
import { advanceWrapUp } from "./advanceWrapUp";
import { handleWrapUp } from "./handleWrapUp";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));

const pty = () => ({ sdk: { send: vi.fn() } }) as unknown as Session["pty"];

function managerWith(sessions: Session[], remote = new Set<string>()) {
	const map = new Map(sessions.map((s) => [s.id, s]));
	const routed: unknown[] = [];
	const update = vi.fn();
	const m = {
		links: {
			route: (_c: unknown, d: { sessionId: string }) => {
				if (!remote.has(d.sessionId)) return false;
				routed.push(d);
				return true;
			},
		},
		session: (id: string) => map.get(id),
		io: { typePrompt: vi.fn() },
		update,
	} as unknown as SessionManager;
	return { m, routed, update };
}

describe("wrap-up", () => {
	it("sends /wrap-up with the note to idle agent sessions at once", () => {
		const idle = makeSession({ id: "a", status: "waiting", pty: pty() });
		const { m, update } = managerWith([idle]);

		handleWrapUp({} as never, m, { sessionIds: ["a"], note: "no PRs" });

		expect(idle.pty?.sdk?.send).toHaveBeenCalledWith("/wrap-up no PRs");
		expect(toSessionInfo(idle).wrapUp).toBe("sent");
		expect(update).toHaveBeenCalledOnce();
	});

	it("queues running sessions until they next go idle", () => {
		const running = makeSession({ id: "b", status: "running", pty: pty() });
		const { m } = managerWith([running]);

		handleWrapUp({} as never, m, { sessionIds: ["b"], note: "" });
		expect(toSessionInfo(running).wrapUp).toBe("queued");
		expect(running.pty?.sdk?.send).not.toHaveBeenCalled();

		running.status = "waiting";
		expect(advanceWrapUp(running, m)).toBe(true);
		expect(running.pty?.sdk?.send).toHaveBeenCalledWith("/wrap-up");
		expect(toSessionInfo(running).wrapUp).toBe("sent");
	});

	it("skips run and server sessions", () => {
		const run = makeSession({
			id: "r",
			commandType: "run",
			status: "waiting",
			pty: pty(),
		});
		const server = makeSession({
			id: "s",
			server: true,
			status: "waiting",
			pty: pty(),
		});
		const { m, update } = managerWith([run, server]);

		handleWrapUp({} as never, m, { sessionIds: ["r", "s"], note: "" });

		expect(run.pendingWrapUp).toBeUndefined();
		expect(server.pendingWrapUp).toBeUndefined();
		expect(update).not.toHaveBeenCalled();
	});

	it("routes linked-node sessions one at a time through the link", () => {
		const { m, routed } = managerWith([], new Set(["peer:7"]));

		handleWrapUp({} as never, m, { sessionIds: ["peer:7"], note: "x" });

		expect(routed).toEqual([
			{ type: "wrap-up", sessionId: "peer:7", note: "x" },
		]);
	});

	it("stops counting a sent wrap-up that ends its turn without a verdict", () => {
		const s = makeSession({
			status: "waiting",
			pty: pty(),
			pendingWrapUp: { stage: "sent", prompt: "/wrap-up" },
		});

		advanceWrapUp(s, managerWith([s]).m);

		expect(s.pendingWrapUp).toBeUndefined();
	});

	it("uses the codex skill mention for codex sessions", () => {
		const s = makeSession({
			status: "waiting",
			harness: "codex",
			pty: pty(),
		});

		handleWrapUp({} as never, managerWith([s]).m, {
			sessionIds: [s.id],
			note: "main only",
		});

		expect(s.pty?.sdk?.send).toHaveBeenCalledWith("$wrap-up main only");
	});
});
