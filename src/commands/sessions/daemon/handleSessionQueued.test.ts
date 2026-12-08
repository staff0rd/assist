import { describe, expect, it, vi } from "vitest";
import { handleSessionQueued } from "./handleSessionQueued";
import type { SessionManager } from "./SessionManager";

function handle(
	session: { sdkQueued?: string[]; pendingPrompts?: string[] } | undefined,
) {
	const client = { send: vi.fn() };
	const manager = { session: vi.fn(() => session) };
	handleSessionQueued(client, manager as unknown as SessionManager, {
		sessionId: "7",
	});
	expect(manager.session).toHaveBeenCalledWith("7");
	return JSON.parse(client.send.mock.calls[0][0] as string) as {
		type: string;
		count: number;
	};
}

describe("handleSessionQueued", () => {
	it("counts sdk queued messages", () => {
		expect(handle({ sdkQueued: ["a", "b"] })).toEqual({
			type: "session-queued",
			count: 2,
		});
	});

	it("counts pending prompts", () => {
		expect(handle({ pendingPrompts: ["a"] }).count).toBe(1);
	});

	it("combines both queues", () => {
		expect(handle({ sdkQueued: ["a"], pendingPrompts: ["b", "c"] }).count).toBe(
			3,
		);
	});

	it("is 0 for a session with empty queues", () => {
		expect(handle({}).count).toBe(0);
	});

	it("is 0 for an unknown session", () => {
		expect(handle(undefined).count).toBe(0);
	});
});
