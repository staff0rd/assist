import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { noOtherPreviewsOpen } from "../shared/openPreviewsNote";
import { flushDeferredResults } from "./flushDeferredResults";
import { handleDeferCommand } from "./handleDeferCommand";
import { handleSetStatus } from "./handleSetStatus";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import type { DeferredResult } from "./runDeferredCommand";
import { createSdkSessionProcess } from "./sdk/createSdkSessionProcess";
import { createSdkTurnTracker } from "./sdk/createSdkTurnTracker";
import type { SessionManager } from "./SessionManager";
import type { Session } from "./types";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const mockRun = vi.fn();
vi.mock("./runDeferredCommand", () => ({
	runDeferredCommand: (...args: unknown[]) => mockRun(...args),
}));

function setup(terminal = false) {
	const push = vi.fn();
	const turn = createSdkTurnTracker(
		"session 7",
		createSdkSessionProcess("7", new AbortController()),
		push,
	);
	const session = makeSession({
		id: "7",
		pty: (terminal ? {} : { sdk: turn }) as Session["pty"],
	});
	const sessions = new Map([["7", session]]);
	const typePrompt = vi.fn();
	const m = {
		links: { route: () => false },
		setStatus: vi.fn(),
		session: (id: string) => sessions.get(id),
		update: vi.fn(),
		io: { typePrompt },
		prPreview: new PrPreviewCoordinator(sessions, vi.fn()),
	} as unknown as SessionManager;
	const ask = (title: string, requestId: string) => {
		const client = { send: vi.fn() };
		const previewKey = `ask ${title}`;
		handleDeferCommand(client, m, {
			sessionId: "7",
			argv: ["ask"],
			title,
			previewKey,
			cwd: "/repo",
		});
		const { ref } = JSON.parse(client.send.mock.calls[0][0]);
		m.prPreview.set(
			{ send: vi.fn() },
			{
				sessionId: "7",
				requestId,
				previewKey,
				kind: "ask",
				title,
				body: "b",
				ref,
			},
		);
		const finish = mockRun.mock.calls.at(-1)?.[1] as (
			r: DeferredResult,
		) => void;
		const decide = () =>
			m.prPreview.decide({ sessionId: "7", requestId, decision: "approve" });
		const approve = () => {
			decide();
			finish({ output: "Approved.\n", exitCode: 0 });
		};
		return { approve, finish, decide };
	};
	const promptContext = () => {
		const client = { send: vi.fn() };
		handleSetStatus(client, m, {
			sessionId: "7",
			status: "running",
			source: "prompt",
			ack: true,
		});
		return JSON.parse(client.send.mock.calls[0][0]).promptContext;
	};
	const delivered = () => push.mock.calls.at(-1)?.[0] as string;
	return { session, m, turn, typePrompt, ask, promptContext, delivered };
}

const stillOpen = (...lines: string[]) =>
	["Previews still open in this session:", ...lines].join("\n");
const newer = stillOpen('- ask "Publish the page" (r2)');

describe("telling the agent which previews are still open", () => {
	beforeEach(() => {
		mockRun.mockReset().mockReturnValue(1);
	});

	it("names the newer ask as open when the earlier one is approved, then beside the user's next message", () => {
		const { ask, promptContext, delivered } = setup();
		const first = ask("Correct one line", "r1");
		ask("Publish the page", "r2");

		first.approve();

		expect(delivered()).toMatch(/for the preview "Correct one line"/);
		expect(delivered().endsWith(`Approved.\n\n${newer}`)).toBe(true);
		expect(promptContext()).toBe(newer);
	});

	it("says no others are open, and adds nothing to a message, once all are decided", () => {
		const { ask, promptContext, delivered } = setup();
		ask("Plan", "r1").approve();

		expect(delivered().endsWith(`\n\n${noOtherPreviewsOpen}`)).toBe(true);
		expect(promptContext()).toBeUndefined();
	});

	it("lists what is open when a queued result is sent, not when it was queued", () => {
		const { ask, turn, delivered } = setup();
		turn.send("while you wait");
		const first = ask("Correct one line", "r1");
		const second = ask("Publish the page", "r2");
		first.approve();
		second.approve();
		ask("Third", "r3");

		turn.setStatus("waiting");

		expect(delivered().match(/Previews still open/g)).toHaveLength(1);
		expect(delivered().endsWith(`\n\n${stillOpen('- ask "Third" (r3)')}`)).toBe(
			true,
		);
	});

	it("does the same for a result queued in a terminal session", () => {
		const { session, m, ask, typePrompt } = setup(true);
		ask("Correct one line", "r1").approve();
		ask("Publish the page", "r2");

		session.status = "waiting";
		flushDeferredResults(session, m);

		expect(typePrompt.mock.calls[0][1].endsWith(`\n\n${newer}`)).toBe(true);
	});

	it("leaves a queued message that is no preview result as it is", () => {
		const { session, m, typePrompt } = setup(true);
		session.pendingDeferredResults = ["/wrap-up"];

		session.status = "waiting";
		flushDeferredResults(session, m);

		expect(typePrompt).toHaveBeenCalledWith("7", "/wrap-up");
	});

	it("does not call the finished command's own preview open when it crashed", () => {
		const { ask, delivered } = setup();
		ask("Plan", "r1").finish({ output: "Error: crashed\n", exitCode: 1 });

		expect(delivered().endsWith(noOtherPreviewsOpen)).toBe(true);
	});

	it("puts closed previews before the open ones, once", () => {
		const { session, ask, promptContext } = setup();
		ask("Publish the page", "r2");
		session.closedPreviewNotes = ["Plan closed"];

		expect(promptContext()).toBe(`Plan closed\n\n${newer}`);
		expect(promptContext()).toBe(newer);
	});
});
