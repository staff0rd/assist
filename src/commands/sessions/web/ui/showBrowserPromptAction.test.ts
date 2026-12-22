import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	RAISE_FAILED,
	showBrowserPromptAction,
} from "./showBrowserPromptAction";
import { browserPromptReplies } from "./useSessionSocket/browserPromptReplies";

describe("showBrowserPromptAction", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(console, "warn").mockImplementation(() => undefined);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	function setup(sends = true) {
		const send = vi.fn((_msg: object) => sends);
		const setError = vi.fn();
		const done = showBrowserPromptAction(send, setError)("7");
		const { requestId, ...sent } = send.mock.calls[0][0] as {
			requestId: string;
		};
		return { setError, done, requestId, sent };
	}

	it("says nothing when the prompt came forward", async () => {
		const { setError, done, requestId, sent } = setup();
		expect(sent).toEqual({ type: "show-browser-prompt", sessionId: "7" });
		browserPromptReplies.settle(requestId, { ok: true });
		await done;
		expect(setError).not.toHaveBeenCalled();
	});

	it("tells the user to switch to Firefox when raising failed", async () => {
		const { setError, done, requestId } = setup();
		browserPromptReplies.settle(requestId, { ok: false, reason: "no" });
		await done;
		expect(setError).toHaveBeenCalledWith(RAISE_FAILED);
	});

	it("tells the user the same when nobody answers", async () => {
		const { setError, done } = setup();
		await vi.advanceTimersByTimeAsync(30_000);
		await done;
		expect(setError).toHaveBeenCalledWith(RAISE_FAILED);
	});

	it("tells the user the same when disconnected", async () => {
		const { setError, done } = setup(false);
		await done;
		expect(setError).toHaveBeenCalledWith(RAISE_FAILED);
	});
});
