import { beforeEach, describe, expect, it, vi } from "vitest";
import { approvedRunningMessage } from "../shared/approvedRunningMessage";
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

import { handleDeferCommand } from "./handleDeferCommand";
import { setPrPreview } from "./setPrPreview";

function setup() {
	const push = vi.fn();
	const turn = createSdkTurnTracker(
		"session 7",
		createSdkSessionProcess("7", new AbortController()),
		push,
	);
	const session = { id: "7", pty: { sdk: turn } } as unknown as Session;
	const manager = {
		session: () => session,
		update: vi.fn(),
	} as unknown as SessionManager;
	const defer = (title: string | undefined, argv = ["ask"], key = "ask") => {
		const send = vi.fn();
		handleDeferCommand({ send }, manager, {
			sessionId: "7",
			argv,
			title,
			previewKey: key,
			cwd: "/repo",
			env: {},
		});
		const reply = JSON.parse(send.mock.calls[0][0] as string);
		const run = mockRun.mock.calls.at(-1) as unknown[];
		return {
			ref: reply.ref as string,
			finish: run[1] as (r: DeferredResult) => void,
			output: run[3] as (o: string) => void,
		};
	};
	return { session, turn, push, defer };
}

const approved = { output: "Approved.\n", exitCode: 0 };

describe("naming the preview a deferred result decides", () => {
	beforeEach(() => {
		mockRun.mockReset().mockReturnValue(123);
	});

	it("names the first ask when its queued approval arrives after a second ask opened", () => {
		const { turn, push, defer } = setup();
		const first = defer("Correct one line");
		turn.send("while you wait");
		first.finish(approved);
		const second = defer("Publish the page");

		turn.setStatus("waiting");

		const message = push.mock.calls.at(-1)?.[0] as string;
		expect(message).toBe(
			`\`assist ask\` finished with exit code 0 for the preview "Correct one line" (ref ${first.ref}):\n\nApproved.\n\nNo other previews are open in this session.`,
		);
		expect(message).not.toContain(second.ref);
	});

	it("tells several open previews with one title apart, whichever is decided first", () => {
		const { turn, push, defer } = setup();
		const title = "New session in web";
		const open = ["a", "b", "c"].map((key) => defer(title, ["prompt"], key));
		expect(new Set(open.map((o) => o.ref)).size).toBe(3);

		for (const { ref, finish } of [open[2], open[0], open[1]]) {
			finish({ output: "Session prompt preview rejected.\n", exitCode: 1 });
			expect(push).toHaveBeenLastCalledWith(
				expect.stringContaining(
					`exit code 1 for the preview "${title}" (ref ${ref}):`,
				),
			);
			turn.setStatus("waiting");
		}
	});

	it("names the preview while its approved command is still running", () => {
		const { push, defer } = setup();
		const batch = defer("Create 9 GitHub issues", ["github", "issue"]);

		batch.output(`${approvedRunningMessage("creating 9 GitHub issues")}\n`);

		expect(push).toHaveBeenCalledWith(
			expect.stringContaining(
				`\`assist github issue\` for the preview "Create 9 GitHub issues" (ref ${batch.ref}) was approved and is still running`,
			),
		);
	});

	it("names the preview a command opened last", () => {
		const { session, push, defer } = setup();
		const post = defer("Post to #dev (1/2)", ["slack", "post"], "slack post");
		setPrPreview(
			new Map([["7", session]]),
			vi.fn(),
			{ send: vi.fn() },
			{
				sessionId: "7",
				requestId: "r2",
				title: "Post to #dev (2/2)",
				body: "",
				kind: "slack-post",
				previewKey: "slack post",
				ref: post.ref,
			},
		);

		post.finish({ output: "Slack message 2 of 2 rejected.\n", exitCode: 1 });

		expect(push).toHaveBeenCalledWith(
			expect.stringContaining(`"Post to #dev (2/2)" (ref ${post.ref})`),
		);
	});

	it("leaves a browser command's result unnamed", () => {
		const { push, defer } = setup();
		const read = defer(undefined, ["browser", "read"], "r1");
		expect(read.ref).toBeUndefined();

		read.finish({ output: "banner\n", exitCode: 0 });

		expect(push).toHaveBeenCalledWith(
			"`assist browser read` finished with exit code 0:\n\nbanner\n\nNo other previews are open in this session.",
		);
	});
});
