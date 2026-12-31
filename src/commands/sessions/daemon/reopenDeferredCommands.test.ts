import { beforeEach, describe, expect, it, vi } from "vitest";
import { supersededPreviewMessage } from "../shared/supersededPreviewMessage";
import { daemonLog } from "./daemonLog";
import type { DeferredResult } from "./runDeferredCommand";
import type { SessionManager } from "./SessionManager";
import type { Session } from "./types";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const mockRun = vi.fn();
vi.mock("./runDeferredCommand", () => ({
	runDeferredCommand: (...args: unknown[]) => mockRun(...args),
}));

import { reopenDeferredCommands } from "./reopenDeferredCommands";

const command = {
	argv: ["backlog", "propose", "--json", "-"],
	stdin: "{}",
	cwd: "/repo",
};

function setup(
	sdk?: { send: ReturnType<typeof vi.fn> },
	pending: Record<string, unknown> = command,
) {
	const session = {
		id: "9",
		pty: sdk ? { sdk } : null,
		deferredCommands: [pending],
	} as unknown as Session;
	const sessions = new Map([["9", session]]);
	const manager = {
		session: (id: string) => sessions.get(id),
		io: { typePrompt: vi.fn() },
	} as unknown as SessionManager;
	reopenDeferredCommands(sessions.values(), manager);
	return session;
}

function finishWith(result: DeferredResult) {
	(mockRun.mock.calls[0][1] as (r: DeferredResult) => void)(result);
}

describe("reopenDeferredCommands", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockRun.mockReset().mockReturnValue(42);
	});

	it("re-runs a pending command with the restored session's env and delivers its decision", () => {
		const sdk = { send: vi.fn() };
		const session = setup(sdk);

		const [run] = mockRun.mock.calls[0];
		expect(run).toMatchObject(command);
		expect(run.env).toMatchObject({
			ASSIST_SESSION_ID: "9",
			ASSIST_SESSION: "1",
		});
		expect(sdk.send).not.toHaveBeenCalled();
		expect(session.deferredCommands).toEqual([command]);
		expect(daemonLog).toHaveBeenCalledWith(
			expect.stringContaining(
				"defer-command backlog propose reopened after daemon restart",
			),
		);

		finishWith({ output: "Added item a1\n", exitCode: 0 });

		expect(sdk.send).toHaveBeenCalledWith(
			"`assist backlog propose` finished with exit code 0:\n\nAdded item a1",
			expect.any(Function),
		);
		expect(session.deferredCommands).toBeUndefined();
	});

	it("does not reopen a preview the agent had closed", () => {
		const session = setup(
			{ send: vi.fn() },
			{ ...command, closedByAgent: true },
		);

		expect(mockRun).not.toHaveBeenCalled();
		expect(session.deferredCommands).toBeUndefined();
	});

	it("re-runs a pending command with its persisted backlog item id", () => {
		setup(
			{ send: vi.fn() },
			{
				...command,
				env: { ASSIST_BACKLOG_ITEM_ID: "a1673" },
			},
		);

		expect(mockRun.mock.calls[0][0].env).toMatchObject({
			ASSIST_SESSION_ID: "9",
			ASSIST_BACKLOG_ITEM_ID: "a1673",
		});
	});

	it("drops the daemon's own backlog item id when none was persisted", () => {
		vi.stubEnv("ASSIST_BACKLOG_ITEM_ID", "999");
		setup({ send: vi.fn() });
		vi.unstubAllEnvs();

		expect(mockRun.mock.calls[0][0].env.ASSIST_BACKLOG_ITEM_ID).toBeUndefined();
	});

	it("delivers nothing when the reopened preview is superseded", () => {
		const sdk = { send: vi.fn() };
		const session = setup(sdk);

		finishWith({ output: `${supersededPreviewMessage}\n`, exitCode: 0 });

		expect(sdk.send).not.toHaveBeenCalled();
		expect(session.deferredCommands).toBeUndefined();
	});

	it("types a reopened decision into an idle terminal session", () => {
		const session = {
			id: "9",
			status: "waiting",
			pty: { write: vi.fn() },
			deferredCommands: [command],
		} as unknown as Session;
		const typePrompt = vi.fn();
		reopenDeferredCommands([session], {
			session: () => session,
			update: vi.fn(),
			io: { typePrompt },
		});

		finishWith({ output: "Added item a1\n", exitCode: 0 });

		expect(typePrompt).toHaveBeenCalledWith(
			"9",
			"`assist backlog propose` finished with exit code 0:\n\nAdded item a1\n\nNo other previews are open in this session.",
		);
		expect(session.deferredCommands).toBeUndefined();
	});

	it("re-runs a pending high-level review without the daemon's harness marker", () => {
		vi.stubEnv("CLAUDECODE", undefined);
		const review = {
			argv: ["review", "--high-level", "2264"],
			cwd: "/repo",
			env: {},
		};
		setup({ send: vi.fn() }, review);
		vi.unstubAllEnvs();

		const [run] = mockRun.mock.calls[0];
		expect(run).toMatchObject({ argv: review.argv, cwd: "/repo" });
		expect(run.env.CLAUDECODE).toBeUndefined();
		expect(daemonLog).toHaveBeenCalledWith(
			expect.stringContaining("reopened after daemon restart"),
		);
	});

	it("drops pending commands of a session that is not live", () => {
		const session = setup();

		expect(mockRun).not.toHaveBeenCalled();
		expect(session.deferredCommands).toBeUndefined();
	});

	it("tells the agent to check an approved command the restart interrupted instead of re-running it", () => {
		const sdk = { send: vi.fn() };
		const session = setup(sdk, { ...command, approved: true });

		expect(mockRun).not.toHaveBeenCalled();
		expect(session.deferredCommands).toBeUndefined();
		expect(sdk.send).toHaveBeenCalledWith(
			expect.stringContaining(
				"`assist backlog propose` was approved, but the sessions daemon restarted while it was running",
			),
		);
	});

	it("keeps the title and reference of a reopened preview", () => {
		const sdk = { send: vi.fn() };
		setup(sdk, { ...command, title: "Fix it", ref: "p1a2b" });

		expect(mockRun.mock.calls[0][0].ref).toBe("p1a2b");
		finishWith({ output: "Added item a1\n", exitCode: 0 });

		expect(sdk.send).toHaveBeenCalledWith(
			'`assist backlog propose` finished with exit code 0 for the preview "Fix it" (ref p1a2b):\n\nAdded item a1',
			expect.any(Function),
		);
	});

	it("names the preview of an approved command the restart interrupted", () => {
		const sdk = { send: vi.fn() };
		setup(sdk, { ...command, title: "Fix it", ref: "p1a2b", approved: true });

		expect(sdk.send).toHaveBeenCalledWith(
			expect.stringContaining(
				'`assist backlog propose` for the preview "Fix it" (ref p1a2b) was approved, but',
			),
		);
	});

	it("gives a command saved before references existed one of its own", () => {
		setup({ send: vi.fn() }, { ...command });

		expect(mockRun.mock.calls[0][0].ref).toMatch(/^p[0-9a-f]{4}$/);
	});
});
