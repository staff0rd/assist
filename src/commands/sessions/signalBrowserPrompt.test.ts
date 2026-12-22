import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectToDaemon } from "./daemon/connectToDaemon";
import { signalBrowserPrompt } from "./signalBrowserPrompt";

vi.mock("./daemon/connectToDaemon", () => ({ connectToDaemon: vi.fn() }));

const connectMock = vi.mocked(connectToDaemon);

describe("signalBrowserPrompt", () => {
	beforeEach(() => {
		connectMock.mockReset();
		vi.stubEnv("ASSIST_SESSION_ID", "7");
	});
	afterEach(() => vi.unstubAllEnvs());

	it("does not touch the daemon when run outside a session", () => {
		vi.stubEnv("ASSIST_SESSION_ID", undefined);

		signalBrowserPrompt("take screenshots")();

		expect(connectMock).not.toHaveBeenCalled();
	});

	it("ignores an unreachable daemon", async () => {
		connectMock.mockRejectedValue(new Error("ENOENT"));

		const release = signalBrowserPrompt("take screenshots");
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

		const release = signalBrowserPrompt("act on github.com");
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
});
