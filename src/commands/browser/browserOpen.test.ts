import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isFirefoxRunning } from "../extension/firefox/isFirefoxRunning";
import { startFirefox } from "../extension/firefox/startFirefox";
import { browserOpen } from "./browserOpen";
import { browserStatus } from "./browserStatus";
import { requestBrowser } from "./requestBrowser";

vi.mock("../extension/firefox/isFirefoxRunning", () => ({
	isFirefoxRunning: vi.fn(),
}));
vi.mock("../extension/firefox/startFirefox", () => ({ startFirefox: vi.fn() }));
vi.mock("./browserStatus", () => ({ browserStatus: vi.fn() }));
vi.mock("./requestBrowser", () => ({ requestBrowser: vi.fn() }));
vi.mock("node:timers/promises", () => ({
	setTimeout: async (ms: number) => void vi.advanceTimersByTime(ms),
}));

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
		expect(startFirefox).toHaveBeenCalledOnce();
		expect(request).toHaveBeenCalledTimes(4);
		expect(browserStatus).toHaveBeenCalledWith({ server });
		expect(process.exitCode).toBeUndefined();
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
			says: "could not start Firefox",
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
