import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRequestDaemonReply = vi.fn();
vi.mock("../daemon/requestDaemonReply", () => ({
	requestDaemonReply: (...args: unknown[]) => mockRequestDaemonReply(...args),
}));

import { daemonSessionLiveness } from "./daemonSessionLiveness";

describe("daemonSessionLiveness", () => {
	beforeEach(() => vi.clearAllMocks());

	it("is live when the daemon replies live=true", async () => {
		mockRequestDaemonReply.mockResolvedValue({
			type: "session-live",
			live: true,
		});
		expect(await daemonSessionLiveness("8")).toBe("live");
		expect(mockRequestDaemonReply).toHaveBeenCalledWith(
			{ type: "session-live", sessionId: "8" },
			"session-live",
			expect.any(Number),
		);
	});

	it("is not live when the daemon replies live=false", async () => {
		mockRequestDaemonReply.mockResolvedValue({
			type: "session-live",
			live: false,
		});
		expect(await daemonSessionLiveness("8")).toBe("not-live");
	});

	it("is unreachable when the daemon gives no answer", async () => {
		mockRequestDaemonReply.mockResolvedValue(undefined);
		expect(await daemonSessionLiveness("8")).toBe("unreachable");
	});

	it("waits several seconds for a stalled daemon", async () => {
		mockRequestDaemonReply.mockResolvedValue(undefined);
		await daemonSessionLiveness("8");
		expect(mockRequestDaemonReply.mock.calls[0][2]).toBeGreaterThanOrEqual(
			10_000,
		);
	});
});
