import type { Socket } from "node:net";
import { PassThrough } from "node:stream";
import { describe, expect, it, vi } from "vitest";
import { daemonLog } from "./daemonLog";
import { handleConnection } from "./handleConnection";
import type { SessionManager } from "./SessionManager";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function createSocket() {
	const socket = new PassThrough();
	const write = vi.fn();
	Object.assign(socket, { write });
	return { socket: socket as unknown as Socket, feed: socket, write };
}

function createManager(overrides: Partial<SessionManager>): SessionManager {
	return {
		addClient: vi.fn(),
		removeClient: vi.fn(),
		clients: { greet: vi.fn() },
		links: { route: vi.fn(() => false) },
		...overrides,
	} as unknown as SessionManager;
}

function flush(): Promise<void> {
	return new Promise((resolve) => setImmediate(resolve));
}

describe("handleConnection", () => {
	it("registers the connection as a client", () => {
		const { socket } = createSocket();
		const manager = createManager({});

		handleConnection(socket, manager);

		expect(manager.addClient).toHaveBeenCalledOnce();
	});

	it("greets the new client with the last-known rate limits", () => {
		const { socket } = createSocket();
		const manager = createManager({});

		handleConnection(socket, manager);

		expect(manager.clients.greet).toHaveBeenCalledOnce();
	});

	describe("when a message handler throws", () => {
		it("sends an error to the client", async () => {
			const { socket, feed, write } = createSocket();
			const manager = createManager({
				spawnAssist: vi.fn(() => {
					throw new Error("posix_spawnp failed.");
				}),
			});

			handleConnection(socket, manager);
			feed.push(
				`${JSON.stringify({ type: "create-assist", assistArgs: ["next"] })}\n`,
			);
			await flush();

			expect(write).toHaveBeenCalledWith(
				`${JSON.stringify({
					type: "error",
					message: "create-assist failed: posix_spawnp failed.",
					requestType: "create-assist",
				})}\n`,
			);
		});

		it("logs the reason to daemon.log", async () => {
			const { socket, feed } = createSocket();
			const manager = createManager({
				spawnAssist: vi.fn(() => {
					throw new Error("git worktree add failed: no space left on device");
				}),
			});

			handleConnection(socket, manager);
			feed.push(
				`${JSON.stringify({ type: "create-assist", assistArgs: ["next"] })}\n`,
			);
			await flush();

			expect(vi.mocked(daemonLog)).toHaveBeenCalledWith(
				"create-assist failed: git worktree add failed: no space left on device",
			);
		});
	});

	describe("when a message handler succeeds", () => {
		it("does not send an error", async () => {
			const { socket, feed, write } = createSocket();
			const manager = createManager({ spawnAssist: vi.fn(() => "1") });

			handleConnection(socket, manager);
			feed.push(
				`${JSON.stringify({ type: "create-assist", assistArgs: ["next"] })}\n`,
			);
			await flush();

			const sent = write.mock.calls.map(([m]) => JSON.parse(m as string));
			expect(sent.some((m) => m.type === "error")).toBe(false);
		});
	});

	describe("when the message asks for a delivery ack", () => {
		it("acks after dispatching, without passing the flag to the handler", async () => {
			const { socket, feed, write } = createSocket();
			const dismissSession = vi.fn();
			const manager = createManager({ dismissSession });

			handleConnection(socket, manager);
			feed.push(
				`${JSON.stringify({ type: "dismiss", sessionId: "7", deliveryAck: true })}\n`,
			);
			await flush();

			expect(dismissSession).toHaveBeenCalledWith("7", false);
			expect(write).toHaveBeenLastCalledWith(
				`${JSON.stringify({ type: "ack" })}\n`,
			);
		});
	});

	it("survives an abrupt disconnect (ECONNRESET)", async () => {
		const { socket, feed } = createSocket();
		const manager = createManager({});

		handleConnection(socket, manager);
		feed.destroy(new Error("read ECONNRESET"));
		await flush();

		expect(manager.removeClient).toHaveBeenCalledOnce();
	});

	it("removes the client when the connection closes", async () => {
		const { socket, feed } = createSocket();
		const manager = createManager({});

		handleConnection(socket, manager);
		feed.end();
		await flush();

		expect(manager.removeClient).toHaveBeenCalledOnce();
	});
});
