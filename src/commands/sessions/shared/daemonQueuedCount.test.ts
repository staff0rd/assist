import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRequestDaemonReply = vi.fn();
vi.mock("../daemon/requestDaemonReply", () => ({
	requestDaemonReply: (...args: unknown[]) => mockRequestDaemonReply(...args),
}));

import { daemonQueuedCount } from "./daemonQueuedCount";

describe("daemonQueuedCount", () => {
	beforeEach(() => vi.clearAllMocks());

	it("returns the daemon's queued count", async () => {
		mockRequestDaemonReply.mockResolvedValue({
			type: "session-queued",
			count: 3,
		});
		expect(await daemonQueuedCount("8")).toBe(3);
		expect(mockRequestDaemonReply).toHaveBeenCalledWith(
			{ type: "session-queued", sessionId: "8" },
			"session-queued",
			expect.any(Number),
		);
	});

	it("is undefined when the daemon gives no answer", async () => {
		mockRequestDaemonReply.mockResolvedValue(undefined);
		expect(await daemonQueuedCount("8")).toBeUndefined();
	});
});
