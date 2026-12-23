import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectToDaemon } from "./daemon/connectToDaemon";
import { switchSession } from "./switchSession";

vi.mock("./daemon/connectToDaemon", () => ({ connectToDaemon: vi.fn() }));

function daemonReplying(reply: object) {
	const socket = new PassThrough();
	const write = vi.fn(() => {
		socket.push(`${JSON.stringify({ type: "sessions", sessions: [] })}\n`);
		socket.push(`${JSON.stringify(reply)}\n`);
		return true;
	});
	Object.assign(socket, { write });
	vi.mocked(connectToDaemon).mockResolvedValue(socket as never);
	return write;
}

describe("switchSession", () => {
	beforeEach(() => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		process.exitCode = undefined;
	});

	it("prints the title of the session it switched to", async () => {
		const write = daemonReplying({
			type: "switch-result",
			title: "Fix the parser",
		});

		await switchSession("7");

		expect(write).toHaveBeenCalledWith(
			`${JSON.stringify({ type: "switch-session", sessionId: "7" })}\n`,
		);
		expect(console.log).toHaveBeenCalledWith("Switched to Fix the parser");
		expect(process.exitCode).toBeUndefined();
	});

	it("exits non-zero with the daemon's reason", async () => {
		daemonReplying({ type: "switch-result", error: "No dashboard is open" });

		await switchSession("7");

		expect(console.error).toHaveBeenCalledWith("No dashboard is open");
		expect(console.log).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
	});

	it("exits non-zero when no daemon is running", async () => {
		vi.mocked(connectToDaemon).mockRejectedValue(new Error("ENOENT"));

		await switchSession("7");

		expect(console.error).toHaveBeenCalledWith("No sessions daemon is running");
		expect(process.exitCode).toBe(1);
	});
});
