import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { Session } from "./createSession";
import { retrySession } from "./retrySession";
import { runRetry } from "./runRetry";
import { serverRunMeta } from "./serverRunMeta";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./serverRunMeta", () => ({ serverRunMeta: vi.fn() }));
vi.mock("./retrySession", () => ({ retrySession: vi.fn(() => true) }));

const meta = vi.mocked(serverRunMeta);
const retry = vi.mocked(retrySession);

function deps() {
	return {
		clients: new Set<never>(),
		onStatusChange: vi.fn(),
		dismiss: vi.fn(),
		notify: vi.fn(),
	};
}

function map(...sessions: Session[]): Map<string, Session> {
	return new Map(sessions.map((s) => [s.id, s]));
}

describe("runRetry", () => {
	beforeEach(() => {
		meta.mockReset();
		retry.mockClear();
	});

	it("blocks relaunch with a conflict when another server is live for the origin", () => {
		meta.mockReturnValue({ server: true, origin: "gh/o/r", group: "default" });
		const target = makeSession({
			id: "2",
			commandType: "run",
			runName: "dev",
			status: "done",
		});
		const live = makeSession({
			id: "1",
			name: "run: dev",
			server: true,
			serverOrigin: "gh/o/r",
			serverGroup: "default",
			serverPort: 3000,
			status: "running",
		});
		const d = deps();

		const conflict = runRetry(map(live, target), "2", false, d);

		expect(conflict).toEqual({
			id: "1",
			name: "run: dev",
			cwd: undefined,
			port: 3000,
			group: "default",
		});
		expect(retry).not.toHaveBeenCalled();
	});

	it("replaces the live server and relaunches when replace is true", () => {
		meta.mockReturnValue({ server: true, origin: "gh/o/r", group: "default" });
		const target = makeSession({
			id: "2",
			commandType: "run",
			runName: "dev",
			status: "done",
		});
		const live = makeSession({
			id: "1",
			server: true,
			serverOrigin: "gh/o/r",
			serverGroup: "default",
			status: "running",
		});
		const d = deps();

		const conflict = runRetry(map(live, target), "2", true, d);

		expect(conflict).toBeNull();
		expect(d.dismiss).toHaveBeenCalledWith("1");
		expect(retry).toHaveBeenCalledOnce();
		expect(d.notify).toHaveBeenCalledOnce();
		expect(target.server).toBe(true);
		expect(target.serverOrigin).toBe("gh/o/r");
		expect(target.serverGroup).toBe("default");
	});

	it("relaunches beside a live server in another group", () => {
		meta.mockReturnValue({ server: true, origin: "gh/o/r", group: "web" });
		const target = makeSession({
			id: "2",
			commandType: "run",
			runName: "web",
			status: "done",
		});
		const live = makeSession({
			id: "1",
			server: true,
			serverOrigin: "gh/o/r",
			serverGroup: "api",
			status: "running",
		});
		const d = deps();

		expect(runRetry(map(live, target), "2", false, d)).toBeNull();
		expect(d.dismiss).not.toHaveBeenCalled();
		expect(retry).toHaveBeenCalledOnce();
		expect(target.serverGroup).toBe("web");
	});

	it("blocks relaunch when the live server shares the group", () => {
		meta.mockReturnValue({ server: true, origin: "gh/o/r", group: "api" });
		const target = makeSession({
			id: "2",
			commandType: "run",
			runName: "api-alt",
			status: "done",
		});
		const live = makeSession({
			id: "1",
			name: "run: api",
			server: true,
			serverOrigin: "gh/o/r",
			serverGroup: "api",
			status: "running",
		});
		const d = deps();

		expect(runRetry(map(live, target), "2", false, d)?.id).toBe("1");
		expect(retry).not.toHaveBeenCalled();
	});

	it("blocks relaunch when another repo's live server holds the port", () => {
		meta.mockReturnValue({
			server: true,
			origin: "gh/o/b",
			group: "coach",
			port: 5173,
		});
		const target = makeSession({
			id: "2",
			commandType: "run",
			runName: "coach-tools:local",
			status: "done",
		});
		const live = makeSession({
			id: "1",
			name: "run: dev",
			server: true,
			serverOrigin: "gh/o/a",
			serverGroup: "default",
			serverPort: 5173,
			status: "running",
		});
		const d = deps();

		expect(runRetry(map(live, target), "2", false, d)?.id).toBe("1");
		expect(retry).not.toHaveBeenCalled();
	});

	it("relaunches without a prompt when no server is live", () => {
		meta.mockReturnValue({ server: true, origin: "gh/o/r", group: "default" });
		const target = makeSession({
			id: "2",
			commandType: "run",
			runName: "dev",
			status: "done",
		});
		const d = deps();

		expect(runRetry(map(target), "2", false, d)).toBeNull();
		expect(retry).toHaveBeenCalledOnce();
	});

	it("drops the last launch's Tailscale address until the new one reports", () => {
		meta.mockReturnValue({ server: true, port: 4174 });
		const target = makeSession({
			id: "2",
			commandType: "run",
			runName: "docs",
			serverTailscaleUrl: "http://pc.ts.net:4173",
		});

		runRetry(map(target), "2", false, deps());

		expect(target.serverTailscaleUrl).toBeUndefined();
	});
});
