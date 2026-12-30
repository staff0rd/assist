import { describe, expect, it, vi } from "vitest";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

import type { RestartResult } from "./restartManagedSession";
import { restartHandler } from "./restartHandler";
import type { SessionManager } from "./SessionManager";

function handle(
	fresh: boolean,
	data: Record<string, unknown>,
	result: RestartResult = { ok: true },
	link?: { state: string },
) {
	const client = { send: vi.fn() };
	const manager = {
		restart: vi.fn(() => result),
		links: {
			localNode: () => "desk",
			nodes: () => ({
				links: link ? [{ name: "laptop", ...link }] : [],
			}),
			route: vi.fn(),
		},
	};
	restartHandler(fresh)(client, manager as unknown as SessionManager, data);
	const sent = client.send.mock.calls.map(([line]) => JSON.parse(line));
	return { manager, sent };
}

describe("restartHandler", () => {
	it("restarts a local session and replies with success", () => {
		const { manager, sent } = handle(false, { sessionId: "3", requestId: "r" });
		expect(manager.restart).toHaveBeenCalledWith("3", false, false);
		expect(sent).toEqual([
			{ type: "restart-result", requestId: "r", ok: true },
		]);
	});

	it("starts over without resuming when fresh", () => {
		const { manager } = handle(true, { sessionId: "3", requestId: "r" });
		expect(manager.restart).toHaveBeenCalledWith("3", true, false);
	});

	it.each([false, true])("keeps yolo when asked to (fresh=%s)", (fresh) => {
		const { manager } = handle(fresh, { sessionId: "3", keepYolo: true });
		expect(manager.restart).toHaveBeenCalledWith("3", fresh, true);
	});

	it("reports a refusal as an error and a failed result", () => {
		const reason = "Session x can't be restarted (no resumable command).";
		const { sent } = handle(
			false,
			{ sessionId: "3", requestId: "r" },
			{ ok: false, reason },
		);
		expect(sent).toEqual([
			{ type: "error", message: reason },
			{ type: "restart-result", requestId: "r", ok: false, reason },
		]);
	});

	it("only sends the error to a client that gave no request id", () => {
		const { sent } = handle(
			false,
			{ sessionId: "3" },
			{ ok: false, reason: "no" },
		);
		expect(sent).toEqual([{ type: "error", message: "no" }]);
	});

	it("forwards a linked node's session to its link", () => {
		const { manager, sent } = handle(
			false,
			{ sessionId: "laptop:4", requestId: "r" },
			{ ok: true },
			{ state: "connected" },
		);
		expect(manager.restart).not.toHaveBeenCalled();
		expect(manager.links.route).toHaveBeenCalledWith(expect.anything(), {
			sessionId: "laptop:4",
			requestId: "r",
		});
		expect(sent).toEqual([]);
	});

	it("fails the request when the linked node is unreachable", () => {
		const { sent } = handle(false, { sessionId: "laptop:4", requestId: "r" });
		expect(sent).toEqual([
			expect.objectContaining({
				type: "restart-result",
				requestId: "r",
				ok: false,
				reason: expect.stringContaining("Cannot reach session laptop:4"),
			}),
		]);
	});
});
