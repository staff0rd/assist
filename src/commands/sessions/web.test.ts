import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ensureDaemonRunning } from "./daemon/ensureDaemonRunning";
import { ensureTailscaleServe } from "./nodes/ensureTailscaleServe";
import { web } from "./web";
import { startWebServer } from "../../shared/startWebServer";

vi.mock("../../shared/startWebServer", () => ({ startWebServer: vi.fn() }));
vi.mock("./daemon/ensureDaemonRunning", () => ({
	ensureDaemonRunning: vi.fn(() => Promise.resolve()),
}));
vi.mock("./nodes/ensureTailscaleServe", () => ({
	ensureTailscaleServe: vi.fn(() => Promise.resolve("served")),
}));
vi.mock("./web/handleRequest", () => ({ handleRequest: vi.fn() }));
vi.mock("./web/handleSocket", () => ({ handleSocket: vi.fn() }));
vi.mock("./web/restartMenu/installRestartMenu", () => ({
	installRestartMenu: vi.fn(),
}));
vi.mock("../../shared/getInstallDir", () => ({ isGitRepo: () => false }));
vi.mock("./web/updates/webStartCommit", () => ({
	webStartCommit: { capture: vi.fn() },
}));
vi.mock("./web/updates/autoRestart/startAutoRestart", () => ({
	startAutoRestart: vi.fn(),
}));
vi.mock("../../shared/sweepStagedAttachments", () => ({
	sweepStagedAttachments: vi.fn(),
}));

const startMock = startWebServer as unknown as ReturnType<typeof vi.fn>;
const ensureMock = ensureDaemonRunning as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
	startMock.mockReset();
	ensureMock.mockReset();
	ensureMock.mockResolvedValue(undefined);
	startMock.mockReturnValue(new EventEmitter());
});

afterEach(() => {
	vi.restoreAllMocks();
});

function flush(): Promise<void> {
	return new Promise((resolve) => setImmediate(resolve));
}

describe("web", () => {
	it("binds the web server before ensuring the daemon", async () => {
		const order: string[] = [];
		startMock.mockImplementation(() => {
			order.push("bind");
			return new EventEmitter();
		});
		ensureMock.mockImplementation(() => {
			order.push("ensure");
			return Promise.resolve();
		});

		await web({ port: "3100" });

		expect(order[0]).toBe("bind");
	});

	it("binds the web server even when the daemon ensure rejects", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		ensureMock.mockRejectedValue(new Error("daemon stalled behind ssh prompt"));

		await expect(web({ port: "3100" })).resolves.toBeUndefined();
		await flush();

		expect(startMock).toHaveBeenCalledTimes(1);
	});

	it("serves its port on the tailnet without failing when that rejects", async () => {
		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(ensureTailscaleServe).mockRejectedValueOnce(
			new Error("access denied"),
		);

		await expect(web({ port: "3110" })).resolves.toBeUndefined();
		await flush();

		expect(ensureTailscaleServe).toHaveBeenCalledWith(3110);
		expect(errorSpy).toHaveBeenCalledWith(
			expect.stringContaining("tailscale serve failed: access denied"),
		);
	});
});
