import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

const pane = (answer: "allow" | "deny"): PreviewOutcome => ({
	decision: answer === "allow" ? "approve" : "reject",
	answers: { browserAnswer: answer },
});

const bodies = () => decide.mock.calls.map(([{ body }]) => JSON.parse(body));

describe("askInPane", () => {
	beforeEach(() => {
		vi.stubEnv("ASSIST_SESSION_ID", "7");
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
});
