import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { Session } from "./createSession";
import { haltSdkTurn, haltTiming } from "./haltSdkTurn";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function sdkSession(overrides: Partial<Session> = {}) {
	const calls: string[] = [];
	const sdk = {
		dequeue: vi.fn((index: number, text: string) => {
			calls.push(`dequeue ${index} ${text}`);
			return true;
		}),
		interrupt: vi.fn(() => {
			calls.push("interrupt");
		}),
	};
	const session = makeSession({
		harness: "claude-sdk",
		pty: { sdk } as unknown as Session["pty"],
		...overrides,
	});
	return { session, sdk, calls };
}

describe("haltSdkTurn", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it("empties the queue, last first, before interrupting so the interrupt can't flush it", async () => {
		const { session, sdk, calls } = sdkSession({
			status: "running",
			sdkQueued: ["a", "b"],
		});
		sdk.interrupt.mockImplementation(() => {
			calls.push("interrupt");
			session.status = "waiting";
		});
		await haltSdkTurn(session);
		expect(calls).toEqual(["dequeue 1 b", "dequeue 0 a", "interrupt"]);
	});

	it("waits for the interrupted turn to settle", async () => {
		const { session } = sdkSession({ status: "running" });
		let done = false;
		const halted = haltSdkTurn(session).then(() => {
			done = true;
		});
		await vi.advanceTimersByTimeAsync(haltTiming.pollMs * 3);
		expect(done).toBe(false);
		session.status = "waiting";
		await vi.advanceTimersByTimeAsync(haltTiming.pollMs);
		await halted;
		expect(done).toBe(true);
	});

	it("gives up waiting after the timeout", async () => {
		const { session } = sdkSession({ status: "running" });
		const halted = haltSdkTurn(session);
		await vi.advanceTimersByTimeAsync(haltTiming.timeoutMs + haltTiming.pollMs);
		await expect(halted).resolves.toBeUndefined();
	});

	it("doesn't interrupt an idle session", async () => {
		const { session, sdk } = sdkSession({ status: "waiting" });
		await haltSdkTurn(session);
		expect(sdk.interrupt).not.toHaveBeenCalled();
	});

	it("does nothing for a session without an SDK handle", async () => {
		const session = makeSession({ status: "running" });
		await expect(haltSdkTurn(session)).resolves.toBeUndefined();
	});
});
