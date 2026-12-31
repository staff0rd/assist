import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { closedPreviewMessage } from "../shared/closedPreviewMessage";
import { handleCloseOwnPreviews } from "./handleCloseOwnPreviews";
import { handleDeferCommand } from "./handleDeferCommand";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import type { DeferredResult } from "./runDeferredCommand";
import type { SessionManager } from "./SessionManager";
import type { Session } from "./types";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const mockRun = vi.fn();
vi.mock("./runDeferredCommand", () => ({
	runDeferredCommand: (...args: unknown[]) => mockRun(...args),
}));

function setup() {
	const send = vi.fn();
	const session = makeSession({
		id: "7",
		pty: { sdk: { send } } as unknown as Session["pty"],
	});
	const sessions = new Map([["7", session]]);
	const m = {
		session: (id: string) => sessions.get(id),
		update: vi.fn(),
		io: { typePrompt: vi.fn() },
		prPreview: new PrPreviewCoordinator(sessions, vi.fn()),
	} as unknown as SessionManager;
	return { session, m, send };
}

function openWaiting(
	m: SessionManager,
	argv: string[],
	previewKey: string,
	requestId: string,
) {
	const waiter = { send: vi.fn() };
	handleDeferCommand({ send: vi.fn() }, m, {
		sessionId: "7",
		argv,
		previewKey,
		cwd: "/repo",
	});
	const onDone = mockRun.mock.calls.at(-1)?.[1] as (r: DeferredResult) => void;
	const show = (id: string) =>
		m.prPreview.set(waiter, {
			sessionId: "7",
			requestId: id,
			previewKey,
			kind: argv[0] === "browser" ? "browser-request" : "ask",
			title: "Plan",
			body: "b",
		});
	show(requestId);
	return { waiter, onDone, show };
}

const close = (m: SessionManager, previewId: string) =>
	handleCloseOwnPreviews({ send: vi.fn() }, m, { sessionId: "7", previewId });

const closedResult = {
	output: `${closedPreviewMessage("Plan", "closed by the agent")}\n`,
	exitCode: 1,
};

describe("close-own-previews", () => {
	beforeEach(() => {
		mockRun.mockReset().mockReturnValue(1);
	});

	it.each([
		["ask", ["ask"]],
		["browser", ["browser", "read"]],
	])(
		"lets the waiting %s command finish but delivers nothing",
		(_name, argv) => {
			const { session, m, send } = setup();
			const { waiter, onDone } = openWaiting(m, argv, "k", "r1");

			close(m, "r1");

			expect(JSON.parse(waiter.send.mock.lastCall?.[0])).toMatchObject({
				type: "pr-decision",
				requestId: "r1",
				dismissed: true,
			});
			expect(session.deferredCommands).toHaveLength(1);

			onDone(closedResult);

			expect(send).not.toHaveBeenCalled();
			expect(session.closedPreviewNotes).toBeUndefined();
			expect(session.deferredCommands).toBeUndefined();
		},
	);

	it("still notes a preview the user closed beside one the agent closed", () => {
		const { session, m } = setup();
		const mine = openWaiting(m, ["ask"], "a", "r1");
		const theirs = openWaiting(m, ["prs", "raise"], "b", "r2");

		close(m, "r1");
		mine.onDone(closedResult);
		theirs.onDone({ output: closedPreviewMessage("PR"), exitCode: 1 });

		expect(session.closedPreviewNotes).toEqual([closedPreviewMessage("PR")]);
	});

	it("delivers a re-run of the closed command, even before the first exits", () => {
		const { m, send } = setup();
		const first = openWaiting(m, ["ask"], "k", "r1");
		close(m, "r1");
		const second = openWaiting(m, ["ask"], "k", "r2");

		first.onDone(closedResult);
		second.onDone({ output: "Approved.", exitCode: 0 });

		expect(send).toHaveBeenCalledOnce();
	});

	it("delivers the answer when the command asks again after the close", () => {
		const { m, send } = setup();
		const { onDone, show } = openWaiting(m, ["browser", "read"], "k", "r1");
		close(m, "r1");

		show("r2");
		onDone({ output: "page", exitCode: 0 });

		expect(send).toHaveBeenCalledOnce();
	});

	it("closes a preview by the reference the agent was given", () => {
		const { session, m } = setup();
		openWaiting(m, ["ask"], "k", "r1");
		const [entry] = session.openPreviewEntries ?? [];
		entry.ref = "p1a2b";

		close(m, "p9999");
		expect(session.openPreviewEntries).toHaveLength(1);

		close(m, "p1a2b");
		expect(session.openPreviewEntries).toBeUndefined();
	});

	it("declines a request naming no preview, closing nothing", () => {
		const { session, m } = setup();
		openWaiting(m, ["ask"], "k", "r1");
		const client = { send: vi.fn() };

		handleCloseOwnPreviews(client, m, { sessionId: "7" });

		expect(session.openPreviewEntries).toHaveLength(1);
		expect(JSON.parse(client.send.mock.lastCall?.[0]).error).toBeDefined();
	});
});
