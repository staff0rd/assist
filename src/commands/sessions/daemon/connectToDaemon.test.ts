import { EventEmitter } from "node:events";
import * as net from "node:net";
import { describe, expect, it, vi } from "vitest";
import { connectToDaemon, isDaemonRunning } from "./connectToDaemon";
import { DaemonAccessDeniedError } from "./DaemonAccessDeniedError";

vi.mock("node:net", () => ({ connect: vi.fn() }));

function connectFailsWith(code: string): void {
	vi.mocked(net.connect).mockImplementation((() => {
		const socket = new EventEmitter();
		queueMicrotask(() =>
			socket.emit(
				"error",
				Object.assign(new Error(`connect ${code}`), { code }),
			),
		);
		return socket;
	}) as never);
}

describe("connectToDaemon", () => {
	it.each(["EPERM", "EACCES"])(
		"reports %s as a running daemon that denied access",
		async (code) => {
			connectFailsWith(code);

			await expect(connectToDaemon()).rejects.toThrow(
				new DaemonAccessDeniedError(code, undefined),
			);
			expect(await isDaemonRunning()).toBe(true);
		},
	);

	it("passes other failures through as no daemon running", async () => {
		connectFailsWith("ENOENT");

		await expect(connectToDaemon()).rejects.toThrow("connect ENOENT");
		expect(await isDaemonRunning()).toBe(false);
	});
});
