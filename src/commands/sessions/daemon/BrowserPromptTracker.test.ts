import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { BrowserPromptTracker } from "./BrowserPromptTracker";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { toSessionInfo } from "./toSessionInfo";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function client(): SessionClient {
	return { send: vi.fn() };
}

describe("BrowserPromptTracker", () => {
	let session: Session;
	let notify: Mock<() => void>;
	let tracker: BrowserPromptTracker;

	beforeEach(() => {
		vi.mocked(daemonLog).mockClear();
		session = makeSession({ id: "1", status: "running", runningSince: 5 });
		notify = vi.fn();
		tracker = new BrowserPromptTracker(new Map([["1", session]]), notify);
	});

	it("exposes what the prompt wants and when it opened", () => {
		const before = Date.now();

		tracker.open(client(), "1", "act on github.com");

		const { browserPrompt } = toSessionInfo(session);
		expect(browserPrompt?.wants).toBe("act on github.com");
		expect(browserPrompt?.since).toBeGreaterThanOrEqual(before);
		expect(notify).toHaveBeenCalledOnce();
	});

	it("leaves the session status, timer and turn alone", () => {
		const c = client();
		tracker.open(c, "1", "take screenshots");
		tracker.clear(c);

		expect(session.status).toBe("running");
		expect(session.runningSince).toBe(5);
		expect(session.waitingSince).toBeNull();
		expect(session.turnCompleted).toBeUndefined();
	});

	it("clears the prompt when its connection closes", () => {
		const c = client();
		tracker.open(c, "1", "take screenshots");
		notify.mockClear();

		tracker.clear(c);

		expect(session.browserPrompt).toBeUndefined();
		expect(notify).toHaveBeenCalledOnce();
	});

	it("keeps showing a prompt until every connection closes", () => {
		const first = client();
		const second = client();
		tracker.open(first, "1", "act on github.com");
		tracker.open(second, "1", "take screenshots");
		expect(session.browserPrompt?.wants).toBe("take screenshots");

		tracker.clear(second);
		expect(session.browserPrompt?.wants).toBe("act on github.com");

		tracker.clear(first);
		expect(session.browserPrompt).toBeUndefined();
	});

	it("ignores a close from a client with no prompt", () => {
		tracker.clear(client());

		expect(notify).not.toHaveBeenCalled();
	});

	it("ignores a prompt for an unknown session", () => {
		tracker.open(client(), "nope", "take screenshots");

		expect(notify).not.toHaveBeenCalled();
		expect(daemonLog).toHaveBeenCalledWith(
			"browser-prompt for unknown session id=nope (ignoring)",
		);
	});
});
