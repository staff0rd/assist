import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserAnswer } from "../sessions/shared/browserRequestSchema";
import type { PreviewOutcome } from "../sessions/shared/PreviewOutcome";
import { requestPreviewDecision } from "../sessions/shared/requestPreviewDecision";
import { askInPane } from "./askInPane";
import { postToPrompt } from "./postToPrompt";

vi.mock("../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: vi.fn(),
}));
vi.mock("./postToPrompt", () => ({ postToPrompt: vi.fn() }));

const decide = vi.mocked(requestPreviewDecision);
const post = vi.mocked(postToPrompt);

const browser = { id: "a", name: "Firefox 146.0", agentProfile: "agent" };
const prompt = {
	id: "relay",
	promptId: "p1",
	wants: "act on x.com",
	doing: "Reading",
	ask: { domain: "x.com", tab: "X", remote: true, browser },
};

const pane = (answer: BrowserAnswer): PreviewOutcome => ({
	decision: answer === "deny" ? "reject" : "approve",
	answers: { browserAnswer: answer },
});

const bodies = () => decide.mock.calls.map(([{ body }]) => JSON.parse(body));

describe("askInPane", () => {
	beforeEach(() => {
		vi.stubEnv("ASSIST_SESSION_ID", "7");
		vi.stubEnv("ASSIST_DEFERRED_RUN", "");
		decide.mockReset().mockReturnValue(new Promise(() => undefined));
		post.mockReset().mockResolvedValue({ ok: true });
	});
	afterEach(() => vi.unstubAllEnvs());

	it("opens nothing outside a session", () => {
		vi.stubEnv("ASSIST_SESSION_ID", undefined);
		askInPane("http://s", prompt)();
		expect(decide).not.toHaveBeenCalled();
	});

	it("opens the request in its session with what it is about", () => {
		askInPane("http://s", prompt);
		expect(decide.mock.calls[0][0]).toMatchObject({
			sessionId: "7",
			kind: "browser-request",
			title: "Let assist act on x.com?",
		});
		expect(bodies()).toEqual([
			{
				prompt: "p1",
				wants: "act on x.com",
				domain: "x.com",
				doing: "Reading",
				tab: "X",
				browser: "agent",
				allowIn: "pane",
			},
		]);
	});

	it.each([
		[{ remote: false }, "firefox"],
		[{ remote: false, outdated: true }, "outdated"],
	])("says where %o has to be allowed", (fields, allowIn) => {
		askInPane("http://s", { ...prompt, ask: { ...prompt.ask, ...fields } });
		expect(bodies()[0]).toMatchObject({ allowIn });
	});

	it.each([
		["allow", pane("allow"), "allow"],
		["deny", pane("deny"), "deny"],
		["run", pane("run"), "run"],
		["allow for 1 hour", pane("allow-hour"), "allow-hour"],
		["a close", { decision: "reject", dismissed: true }, "close"],
		["a plain approval", { decision: "approve" }, "close"],
	] as [string, PreviewOutcome, string][])(
		"sends %s on to the prompt once",
		async (_name, outcome, answer) => {
			decide.mockResolvedValueOnce(outcome);
			askInPane("http://s", prompt);
			await vi.waitFor(() =>
				expect(post).toHaveBeenCalledWith("http://s", "/api/browser/answer", {
					id: "relay",
					answer,
				}),
			);
			expect(decide).toHaveBeenCalledOnce();
		},
	);

	it("shows the whole script and keeps its choices when an answer was not taken", async () => {
		const wants = "run a script on x.com";
		const script = "return 1;\n".repeat(500);
		decide.mockResolvedValueOnce(pane("run"));
		post.mockResolvedValueOnce({ ok: false, reason: "no reply" });
		askInPane("http://s", { ...prompt, wants, script });
		await vi.waitFor(() => expect(decide).toHaveBeenCalledTimes(2));
		expect(decide.mock.calls[0][0].title).toBe("Run a script on x.com?");
		for (const body of bodies())
			expect(body).toMatchObject({ script, allowIn: "pane" });
	});

	it("asks again, pointing to Firefox, when Allow was not taken", async () => {
		decide.mockResolvedValueOnce(pane("allow"));
		post.mockResolvedValueOnce({ ok: false, reason: "revoked" });
		askInPane("http://s", prompt);
		await vi.waitFor(() => expect(decide).toHaveBeenCalledTimes(2));
		expect(bodies()[1]).toMatchObject({ allowIn: "firefox" });
	});

	it("closes the pane when Firefox answers first, and asks no more", async () => {
		let failWaiting = (_error: Error) => {};
		decide.mockReturnValueOnce(
			new Promise((_resolve, reject) => (failWaiting = reject)),
		);
		const close = askInPane("http://s", prompt);
		const { signal } = decide.mock.calls[0][1] ?? {};
		expect(signal?.aborted).toBe(false);
		close();
		expect(signal?.aborted).toBe(true);
		failWaiting(new Error("no longer waiting"));
		await Promise.resolve();
		expect(post).not.toHaveBeenCalled();
		expect(decide).toHaveBeenCalledOnce();
	});

	it("says why the session closed the pane, which the user did not", async () => {
		const onSessionClosed = vi.fn();
		decide.mockResolvedValueOnce({
			decision: "reject",
			dismissed: true,
			reason: "session restarted",
		});
		askInPane("http://s", prompt, onSessionClosed);
		await vi.waitFor(() => expect(post).toHaveBeenCalled());
		expect(onSessionClosed).toHaveBeenCalledWith("session restarted");
	});

	describe("in the daemon's run of the command", () => {
		beforeEach(() => {
			vi.stubEnv("ASSIST_DEFERRED_RUN", "1");
			vi.spyOn(process, "exit").mockImplementation((() => {}) as never);
		});
		afterEach(() => vi.restoreAllMocks());

		it("leaves the prompt open for the run that a restarted daemon starts", async () => {
			decide.mockRejectedValueOnce(new Error("daemon closed"));
			askInPane("http://s", prompt);
			await vi.waitFor(() => expect(process.exit).toHaveBeenCalledWith(1));
			expect(post).not.toHaveBeenCalled();
		});

		it("closes the prompt when the session is gone", async () => {
			decide.mockRejectedValueOnce(new Error("No live session 7 for x"));
			askInPane("http://s", prompt);
			await vi.waitFor(() =>
				expect(post).toHaveBeenCalledWith("http://s", "/api/browser/answer", {
					id: "relay",
					answer: "close",
				}),
			);
			expect(process.exit).not.toHaveBeenCalled();
		});
	});

	it("closes a sign-in whose pane could not be opened, as only the pane can take it", async () => {
		decide.mockRejectedValueOnce(new Error("connect ENOENT"));
		const closed = vi.fn();
		const wants = "sign in to x.com";
		const signin = { host: "x.com", fields: ["password" as const] };
		askInPane(
			"http://s",
			{ ...prompt, wants, ask: { ...prompt.ask, signin } },
			closed,
		);
		await vi.waitFor(() =>
			expect(post).toHaveBeenCalledWith("http://s", "/api/browser/answer", {
				id: "relay",
				answer: "close",
			}),
		);
		expect(closed).toHaveBeenCalledWith("the preview pane could not be opened");
		expect(decide.mock.calls[0][0].title).toBe("Sign in to x.com?");
		expect(bodies()[0].signin).toEqual({ request: "relay", ...signin });
	});
});
