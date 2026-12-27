import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WebSocket } from "ws";
import { launchClone } from "../../backlog/web/ui/components/launchClone";
import { connectToDaemon } from "../daemon/connectToDaemon";
import type { Session } from "../daemon/createSession";
import { messageHandlers } from "../daemon/messageHandlers";
import type { SessionManager } from "../daemon/SessionManager";
import { spawnPty } from "../daemon/spawnPty";
import { createWorktree } from "../daemon/worktree/createWorktree";
import {
	spawnAssistInTree,
	type TreeSpawnContext,
} from "../daemon/worktree/spawnInTree";
import { handleSocket } from "./handleSocket";
import { createAssistSessionAction } from "./ui/createAssistSessionAction";

vi.mock("../daemon/connectToDaemon", () => ({ connectToDaemon: vi.fn() }));
vi.mock("../daemon/ensureDaemonRunning", () => ({
	ensureDaemonRunning: vi.fn(() => Promise.resolve()),
}));
vi.mock("../daemon/daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("../daemon/spawnPty", () => ({
	spawnPty: vi.fn(() => ({ fake: "pty" })),
}));
vi.mock("../daemon/worktree/createWorktree", () => ({
	createWorktree: vi.fn(() => ({ path: "/spilled", ready: Promise.resolve() })),
}));
vi.mock("../daemon/worktree/worktreeConfigFor", () => ({
	worktreeConfigFor: () => ({ enabled: true, trunk: false }),
}));

let serverCwd: string;

beforeEach(() => {
	serverCwd = realpathSync(mkdtempSync(join(tmpdir(), "clone-launch-")));
});

afterEach(() => rmSync(serverCwd, { recursive: true, force: true }));

function daemonManager() {
	const sessions = new Map<string, Session>();
	const ctx: TreeSpawnContext = {
		sessions,
		spawnWith: (create) => {
			const session = create("1");
			sessions.set(session.id, session);
			return session.id;
		},
		notify: vi.fn(),
		startHeld: vi.fn(),
	};
	const manager = {
		links: { route: () => false },
		session: (id: string) => sessions.get(id),
		spawnAssist: (
			...args: Parameters<SessionManager["spawnAssist"]>
		): string => {
			const [assistArgs, cwd, meta, context] = args;
			return spawnAssistInTree(ctx, assistArgs, cwd, meta, context);
		},
	} as unknown as SessionManager;
	return { sessions, manager };
}

async function relayThroughWebServer(message: unknown) {
	const conn = new PassThrough();
	const write = vi.fn();
	Object.assign(conn, { write });
	vi.mocked(connectToDaemon).mockResolvedValue(conn as never);
	let receive: (msg: string) => void = () => {};
	const ws = {
		on: (event: string, cb: (msg: string) => void) => {
			if (event === "message") receive = cb;
		},
	} as unknown as WebSocket;
	handleSocket(ws, { serverCwd });
	receive(JSON.stringify(message));
	await vi.waitFor(() => expect(write).toHaveBeenCalled());
	return JSON.parse(write.mock.calls[0]![0]);
}

describe("a clone launched from a web server outside any git repo", () => {
	it("starts in the web server's folder with no worktree", async () => {
		const send = vi.fn();
		launchClone(
			{
				origin: "github.com/acme/app",
				cloneTarget: "~/git/app",
				displayName: "app",
			},
			createAssistSessionAction(send),
		);
		const { sessions, manager } = daemonManager();

		const relayed = await relayThroughWebServer(send.mock.calls[0]![0]);
		messageHandlers["create-assist"]!(
			{ send: vi.fn() } as never,
			manager,
			relayed,
		);

		const session = sessions.get("1");
		expect(session?.assistArgs).toEqual([
			"backlog",
			"clone",
			"github.com/acme/app",
		]);
		expect(session?.cwd).toBe(serverCwd);
		expect(session?.worktree).toBeUndefined();
		expect(session?.error).toBeUndefined();
		expect(session?.pty).toEqual({ fake: "pty" });
		expect(spawnPty).toHaveBeenCalledOnce();
		expect(createWorktree).not.toHaveBeenCalled();
	});
});
