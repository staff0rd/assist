import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../shared/loadConfig";
import { createFirefoxProfile } from "../extension/firefox/createFirefoxProfile";
import { firefoxExists } from "../extension/firefox/firefoxExists";
import { startFirefox } from "../extension/firefox/startFirefox";
import { readLocalBuild } from "../extension/readLocalBuild";
import { allowAgentPopups } from "./allowAgentPopups";
import { askWebServer } from "./askWebServer";
import { browserOpen } from "./browserOpen";
import { browserStatus } from "./browserStatus";
import { reportPopupRestart } from "./reportPopupRestart";
import { requestBrowser } from "./requestBrowser";

vi.mock("../../lib/detectPlatform", () => ({ detectPlatform: () => "wsl" }));
vi.mock("../../shared/loadConfig", () => ({ loadConfig: vi.fn() }));
vi.mock("../extension/firefox/firefoxExists", () => ({
	firefoxExists: vi.fn(),
}));
vi.mock("../extension/firefox/createFirefoxProfile", () => ({
	createFirefoxProfile: vi.fn(),
}));
vi.mock("../extension/firefox/startFirefox", () => ({ startFirefox: vi.fn() }));
vi.mock("../extension/readLocalBuild", () => ({ readLocalBuild: vi.fn() }));
vi.mock("./allowAgentPopups", () => ({ allowAgentPopups: vi.fn() }));
vi.mock("./reportPopupRestart", () => ({ reportPopupRestart: vi.fn() }));
vi.mock("./askWebServer", () => ({ askWebServer: vi.fn() }));
vi.mock("./browserStatus", () => ({ browserStatus: vi.fn() }));
vi.mock("./requestBrowser", () => ({ requestBrowser: vi.fn() }));
vi.mock("node:timers/promises", () => ({
	setTimeout: async (ms: number) => void vi.advanceTimersByTime(ms),
}));

const DEV = String.raw`C:\Program Files\Firefox Developer Edition\firefox.exe`;
const server = "http://localhost:3100";
const user = { id: "ab12cd", name: "Firefox 146.0" };
const agent = { ...user, id: "9f8e7d", agentProfile: "assist-agent" };
const connected = {
	ok: true as const,
	version: "1.2.3",
	result: { tabUrl: "", contentScript: false },
};
const noTab = { ok: false as const, error: "no tab", version: "1.2.3" };

describe("browserOpen", () => {
	const request = vi.mocked(requestBrowser);
	let printed: ReturnType<typeof vi.spyOn>;
	let logged: ReturnType<typeof vi.spyOn>;

	/** Answers each look at the connected browsers in turn, then repeats the last. */
	function browsersAre(...looks: object[][]): void {
		vi.mocked(askWebServer).mockImplementation(async (_server, _path, field) =>
			field === "code" ? "c0de" : looks.length > 1 ? looks.shift() : looks[0],
		);
	}

	beforeEach(() => {
		vi.useFakeTimers();
		logged = vi.spyOn(console, "log").mockImplementation(() => {});
		printed = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(loadConfig).mockReturnValue({
			browser: { agentProfile: "assist-agent" },
		} as never);
		vi.mocked(firefoxExists).mockReturnValue(true);
		vi.mocked(createFirefoxProfile).mockResolvedValue(true);
		vi.mocked(startFirefox).mockResolvedValue(true);
		request.mockResolvedValue(connected);
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.resetAllMocks();
		process.exitCode = undefined;
	});

	it("creates and starts the agent profile while the user's browser is connected", async () => {
		browsersAre([user], [user], [user, agent]);
		request.mockResolvedValueOnce(noTab);
		await browserOpen({ server });
		expect(createFirefoxProfile).toHaveBeenCalledExactlyOnceWith(
			"wsl",
			DEV,
			"assist-agent",
		);
		expect(startFirefox).toHaveBeenCalledExactlyOnceWith("wsl", DEV, [
			"-P",
			"assist-agent",
			"http://localhost:3100/browser/agent?code=c0de",
		]);
		expect(request).toHaveBeenCalledTimes(2);
		for (const [target] of request.mock.calls)
			expect(target.browser).toBe(agent.id);
		expect(browserStatus).toHaveBeenCalledWith({ server });
		expect(process.exitCode).toBeUndefined();
	});

	it("uses the configured Firefox and profile name", async () => {
		const firefoxPath = String.raw`D:\Firefox\firefox.exe`;
		vi.mocked(loadConfig).mockReturnValue({
			browser: { firefoxPath, agentProfile: "robots" },
		} as never);
		browsersAre([agent], [agent, { ...user, agentProfile: "robots" }]);
		await browserOpen({ server });
		expect(startFirefox).toHaveBeenCalledExactlyOnceWith(
			"wsl",
			firefoxPath,
			expect.arrayContaining(["-P", "robots"]),
		);
		expect(browserStatus).toHaveBeenCalledWith({ server });
	});

	it("opens nothing when the agent profile is already connected", async () => {
		browsersAre([user, agent]);
		await browserOpen({ server });
		expect(createFirefoxProfile).not.toHaveBeenCalled();
		expect(startFirefox).not.toHaveBeenCalled();
		expect(browserStatus).toHaveBeenCalledWith({ server });
	});

	it("allows popups before starting, then checks that the running profile has them", async () => {
		vi.mocked(allowAgentPopups).mockImplementation(() => {
			expect(createFirefoxProfile).toHaveBeenCalled();
			expect(startFirefox).not.toHaveBeenCalled();
			return "/profiles/agent";
		});
		browsersAre([], [agent]);
		await browserOpen({ server });
		expect(startFirefox).toHaveBeenCalledOnce();
		expect(reportPopupRestart).toHaveBeenCalledExactlyOnceWith(
			"/profiles/agent",
			"assist-agent",
			3_000,
		);
		expect(process.exitCode).toBeUndefined();
	});

	it("allows popups in a connected profile and checks if it must restart", async () => {
		vi.mocked(allowAgentPopups).mockReturnValue("/profiles/agent");
		browsersAre([agent]);
		await browserOpen({ server });
		expect(startFirefox).not.toHaveBeenCalled();
		expect(reportPopupRestart).toHaveBeenCalledExactlyOnceWith(
			"/profiles/agent",
			"assist-agent",
			0,
		);
	});

	it("keeps waiting when the agent profile disconnects between checks", async () => {
		browsersAre([], [agent]);
		request.mockRejectedValueOnce(
			Object.assign(new Error("gone"), { status: 404 }),
		);
		await browserOpen({ server });
		expect(request).toHaveBeenCalledTimes(2);
		expect(browserStatus).toHaveBeenCalledOnce();
	});

	it("reports only once the newer packed extension has replaced the one that connected first", async () => {
		vi.mocked(readLocalBuild).mockResolvedValue({
			version: "1.3.0.1",
			xpiPath: "",
		});
		browsersAre([], [agent], [agent], [], [agent]);
		request
			.mockResolvedValueOnce(connected)
			.mockResolvedValueOnce(connected)
			.mockResolvedValue({ ...connected, version: "1.3.0.1" });
		vi.mocked(browserStatus).mockImplementation(async () => {
			expect(request).toHaveBeenCalledTimes(3);
		});
		await browserOpen({ server });
		expect(browserStatus).toHaveBeenCalledOnce();
		expect(logged.mock.calls.flat().join("\n")).not.toContain(
			"extension not updated",
		);
		expect(process.exitCode).toBeUndefined();
	});

	it("says so and still reports when the newer packed extension never connects", async () => {
		vi.mocked(readLocalBuild).mockResolvedValue({
			version: "1.3.0.1",
			xpiPath: "",
		});
		browsersAre([], [agent]);
		await browserOpen({ server });
		expect(logged).toHaveBeenCalledWith(
			expect.stringContaining(
				"extension not updated: v1.3.0.1 did not connect within 30s",
			),
		);
		expect(browserStatus).toHaveBeenCalledOnce();
		expect(process.exitCode).toBeUndefined();
	});

	it("opens nothing when no Firefox is at the path", async () => {
		vi.mocked(firefoxExists).mockReturnValue(false);
		browsersAre([]);
		await browserOpen({ server });
		expect(createFirefoxProfile).not.toHaveBeenCalled();
		const [[message]] = printed.mock.calls;
		expect(message).toContain(DEV);
		expect(message).toContain("assist config set browser.firefoxPath");
		expect(process.exitCode).toBe(1);
	});

	it.each([
		{
			failure: "only the user's browser ever connects",
			says: "assist-agent did not connect to http://localhost:3100 within 60s",
		},
		{
			failure: "the profile can't be created",
			creates: false,
			says: "could not create the Firefox profile assist-agent",
		},
		{
			failure: "Firefox won't start",
			starts: false,
			says: `could not start Firefox at ${DEV}`,
		},
	])(
		"exits non-zero when $failure",
		async ({ creates = true, starts = true, says }) => {
			vi.mocked(createFirefoxProfile).mockResolvedValue(creates);
			vi.mocked(startFirefox).mockResolvedValue(starts);
			browsersAre([user]);
			await browserOpen({ server });
			expect(printed).toHaveBeenCalledWith(expect.stringContaining(says));
			expect(process.exitCode).toBe(1);
			expect(request).not.toHaveBeenCalled();
			expect(browserStatus).not.toHaveBeenCalled();
		},
	);
});
