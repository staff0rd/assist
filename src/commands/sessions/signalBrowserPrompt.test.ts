import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectToDaemon } from "./daemon/connectToDaemon";
import { signalBrowserPrompt } from "./signalBrowserPrompt";

vi.mock("./daemon/connectToDaemon", () => ({ connectToDaemon: vi.fn() }));

const connectMock = vi.mocked(connectToDaemon);
const raise = vi.fn();

describe("signalBrowserPrompt", () => {
	beforeEach(() => {
		connectMock.mockReset();
		vi.stubEnv("ASSIST_SESSION_ID", "7");
	});
	afterEach(() => vi.unstubAllEnvs());

	it("does not touch the daemon when run outside a session", () => {
		vi.stubEnv("ASSIST_SESSION_ID", undefined);

		signalBrowserPrompt("take screenshots", raise)();

		expect(connectMock).not.toHaveBeenCalled();
	});

	it("ignores an unreachable daemon", async () => {
		connectMock.mockRejectedValue(new Error("ENOENT"));

		const release = signalBrowserPrompt("take screenshots", raise);
		await Promise.resolve();

		expect(release).not.toThrow();
	});

	it("reports what the prompt wants and holds the connection until released", async () => {
		const socket = {
			on: vi.fn(),
			unref: vi.fn(),
			write: vi.fn(),
			destroy: vi.fn(),
		};
		connectMock.mockResolvedValue(socket as never);

		const release = signalBrowserPrompt("act on github.com", raise);
		await Promise.resolve();

		expect(JSON.parse(socket.write.mock.calls[0]![0])).toEqual({
			type: "browser-prompt",
			wants: "act on github.com",
			sessionId: "7",
		});
		expect(socket.destroy).not.toHaveBeenCalled();
		release();
		expect(socket.destroy).toHaveBeenCalled();
	});

	it("raises the prompt when the daemon asks and answers with the outcome", async () => {
		const socket = Object.assign(new EventEmitter(), {
			unref: vi.fn(),
			write: vi.fn(),
			destroy: vi.fn(),
			destroyed: false,
		});
		connectMock.mockResolvedValue(socket as never);
		raise.mockResolvedValue({ ok: false, reason: "no luck" });
		signalBrowserPrompt("act on github.com", raise);
		await Promise.resolve();

		socket.emit("data", '{"type":"sessions","sessions":[]}\n');
		expect(raise).not.toHaveBeenCalled();
		socket.emit("data", '{"type":"raise-browser-prompt","requestId":"q1"}\n');

		await vi.waitFor(() => expect(socket.write).toHaveBeenCalledTimes(2));
		expect(JSON.parse(socket.write.mock.calls[1]![0])).toEqual({
			type: "browser-prompt-raised",
			requestId: "q1",
			ok: false,
			reason: "no luck",
		});
	});
});
