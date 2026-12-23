import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../shared/loadConfig";
import { firefoxExists } from "../extension/firefox/firefoxExists";
import { isFirefoxRunning } from "../extension/firefox/isFirefoxRunning";
import { startFirefox } from "../extension/firefox/startFirefox";
import { browserOpen } from "./browserOpen";
import { browserStatus } from "./browserStatus";
import { requestBrowser } from "./requestBrowser";

vi.mock("../../lib/detectPlatform", () => ({ detectPlatform: () => "wsl" }));
vi.mock("../../shared/loadConfig", () => ({ loadConfig: vi.fn() }));
vi.mock("../extension/firefox/firefoxExists", () => ({
	firefoxExists: vi.fn(),
}));
vi.mock("../extension/firefox/isFirefoxRunning", () => ({
	isFirefoxRunning: vi.fn(),
}));
vi.mock("../extension/firefox/startFirefox", () => ({ startFirefox: vi.fn() }));
vi.mock("./browserStatus", () => ({ browserStatus: vi.fn() }));
vi.mock("./requestBrowser", () => ({ requestBrowser: vi.fn() }));
vi.mock("node:timers/promises", () => ({
	setTimeout: async (ms: number) => void vi.advanceTimersByTime(ms),
}));

const DEV = String.raw`C:\Program Files\Firefox Developer Edition\firefox.exe`;
const server = "http://localhost:3100";
const notConnected = Object.assign(new Error("none"), { status: 503 });
const connected = {
	ok: true as const,
	version: "1.2.3",
	result: { tabUrl: "", contentScript: false },
};

describe("browserOpen", () => {
	const request = vi.mocked(requestBrowser);
	let printed: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(console, "log").mockImplementation(() => {});
		printed = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(loadConfig).mockReturnValue({} as never);
		vi.mocked(firefoxExists).mockReturnValue(true);
		vi.mocked(isFirefoxRunning).mockResolvedValue(false);
		vi.mocked(startFirefox).mockResolvedValue(true);
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.resetAllMocks();
		process.exitCode = undefined;
	});

	it("starts Firefox, waits for the extension and prints the status", async () => {
		request
			.mockRejectedValueOnce(notConnected)
			.mockRejectedValueOnce(notConnected)
			.mockResolvedValueOnce({
				ok: false,
				error: "no active tab found",
				version: "1.2.3",
			})
			.mockResolvedValue(connected);
		await browserOpen({ server });
		expect(startFirefox).toHaveBeenCalledExactlyOnceWith("wsl", DEV);
		expect(console.log).toHaveBeenCalledWith(expect.stringContaining(DEV));
		expect(request).toHaveBeenCalledTimes(4);
		expect(browserStatus).toHaveBeenCalledWith({ server });
		expect(process.exitCode).toBeUndefined();
	});

	it("checks and starts the configured Firefox", async () => {
		const firefoxPath = String.raw`D:\Firefox\firefox.exe`;
		vi.mocked(loadConfig).mockReturnValue({
			browser: { firefoxPath },
		} as never);
		request.mockRejectedValueOnce(notConnected).mockResolvedValue(connected);
		await browserOpen({ server });
		expect(isFirefoxRunning).toHaveBeenCalledWith("wsl", firefoxPath);
		expect(startFirefox).toHaveBeenCalledExactlyOnceWith("wsl", firefoxPath);
	});

	it("opens nothing when no Firefox is at the path", async () => {
		vi.mocked(firefoxExists).mockReturnValue(false);
		request.mockRejectedValue(notConnected);
		await browserOpen({ server });
		expect(startFirefox).not.toHaveBeenCalled();
		const [[message]] = printed.mock.calls;
		expect(message).toContain(DEV);
		expect(message).toContain("assist config set browser.firefoxPath");
		expect(process.exitCode).toBe(1);
	});

	it("opens nothing when a browser is already connected", async () => {
		request.mockResolvedValue(connected);
		await browserOpen({ server });
		expect(startFirefox).not.toHaveBeenCalled();
		expect(console.log).toHaveBeenCalledWith(
			expect.stringContaining("already connected"),
		);
		expect(browserStatus).toHaveBeenCalledOnce();
	});

	it("only waits when Firefox is already running", async () => {
		vi.mocked(isFirefoxRunning).mockResolvedValue(true);
		request.mockRejectedValueOnce(notConnected).mockResolvedValue(connected);
		await browserOpen({ server });
		expect(startFirefox).not.toHaveBeenCalled();
		expect(browserStatus).toHaveBeenCalledOnce();
	});

	it("starts Firefox when it can't tell whether it is running", async () => {
		vi.mocked(isFirefoxRunning).mockResolvedValue(undefined);
		request.mockRejectedValueOnce(notConnected).mockResolvedValue(connected);
		await browserOpen({ server });
		expect(startFirefox).toHaveBeenCalledOnce();
	});

	it.each([
		{ failure: "the extension never connects", says: "within 30s" },
		{
			failure: "Firefox won't start",
			starts: false,
			says: `could not start Firefox at ${DEV}`,
		},
		{
			failure: "the web server is unreachable",
			error: new Error("unreachable"),
			says: "unreachable",
		},
	])(
		"exits non-zero when $failure",
		async ({ starts = true, error = notConnected, says }) => {
			vi.mocked(startFirefox).mockResolvedValue(starts);
			request.mockRejectedValue(error);
			await browserOpen({ server });
			expect(printed).toHaveBeenCalledWith(expect.stringContaining(says));
			expect(process.exitCode).toBe(1);
			expect(browserStatus).not.toHaveBeenCalled();
		},
	);
});
