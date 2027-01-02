import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../shared/loadConfig";
import {
	START_AGENT_FIREFOX_PATH,
	type StartedFirefox,
} from "../extension/browserLink/types";
import { readLocalBuild } from "../extension/readLocalBuild";
import { allowAgentPopups } from "./allowAgentPopups";
import { askWebServer } from "./askWebServer";
import { browserOpen } from "./browserOpen";
import { browserStatus } from "./browserStatus";
import { reportPopupRestart } from "./reportPopupRestart";
import { requestBrowser } from "./requestBrowser";

vi.mock("../../shared/loadConfig", () => ({ loadConfig: vi.fn() }));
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
			field === "started"
				? starts()
				: looks.length > 1
					? looks.shift()
					: looks[0],
		);
	}

	const starts = vi.fn<() => StartedFirefox>();

	beforeEach(() => {
		vi.useFakeTimers();
		logged = vi.spyOn(console, "log").mockImplementation(() => {});
		printed = vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(loadConfig).mockReturnValue({
			browser: { agentProfile: "assist-agent" },
		} as never);
		vi.mocked(allowAgentPopups).mockReturnValue({});
		starts.mockReturnValue({ path: DEV });
		request.mockResolvedValue(connected);
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.resetAllMocks();
		process.exitCode = undefined;
	});

	it("has the web server start the agent profile while the user's browser is connected", async () => {
		browsersAre([user], [user], [user, agent]);
		request.mockResolvedValueOnce(noTab);
		await browserOpen({ server });
		expect(starts).toHaveBeenCalledOnce();
		expect(askWebServer).toHaveBeenCalledWith(
			server,
			START_AGENT_FIREFOX_PATH,
			"started",
			{ body: { profile: "assist-agent" }, timeoutMs: 60_000 },
		);
		expect(request).toHaveBeenCalledTimes(2);
		for (const [target] of request.mock.calls)
			expect(target.browser).toBe(agent.id);
		expect(browserStatus).toHaveBeenCalledWith({ server });
		expect(process.exitCode).toBeUndefined();
	});

	it("starts the configured profile", async () => {
		vi.mocked(loadConfig).mockReturnValue({
			browser: { agentProfile: "robots" },
		} as never);
		browsersAre([agent], [agent, { ...user, agentProfile: "robots" }]);
		await browserOpen({ server });
		expect(askWebServer).toHaveBeenCalledWith(
			server,
			START_AGENT_FIREFOX_PATH,
			"started",
			expect.objectContaining({ body: { profile: "robots" } }),
		);
		expect(browserStatus).toHaveBeenCalledWith({ server });
	});

	it("opens nothing when the agent profile is already connected", async () => {
		browsersAre([user, agent]);
		await browserOpen({ server });
		expect(starts).not.toHaveBeenCalled();
		expect(browserStatus).toHaveBeenCalledWith({ server });
	});

	it("checks that the profile the web server started has popups allowed", async () => {
		starts.mockReturnValue({ path: DEV, profileDir: "/profiles/agent" });
		browsersAre([], [agent]);
		await browserOpen({ server });
		expect(allowAgentPopups).not.toHaveBeenCalled();
		expect(reportPopupRestart).toHaveBeenCalledExactlyOnceWith(
			"/profiles/agent",
			"assist-agent",
			3_000,
		);
		expect(process.exitCode).toBeUndefined();
	});

	it("allows popups in a connected profile and checks if it must restart", async () => {
		vi.mocked(allowAgentPopups).mockReturnValue({
			profileDir: "/profiles/agent",
		});
		browsersAre([agent]);
		await browserOpen({ server });
		expect(starts).not.toHaveBeenCalled();
		expect(reportPopupRestart).toHaveBeenCalledExactlyOnceWith(
			"/profiles/agent",
			"assist-agent",
			0,
		);
	});

	it("warns when the web server could not allow popups", async () => {
		starts.mockReturnValue({ path: DEV, popupWarning: "no popups" });
		browsersAre([], [agent]);
		await browserOpen({ server });
		expect(printed).toHaveBeenCalledWith(expect.stringContaining("no popups"));
		expect(reportPopupRestart).not.toHaveBeenCalled();
		expect(process.exitCode).toBeUndefined();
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

	it.each([
		{
			failure: "only the user's browser ever connects",
			says: "assist-agent did not connect to http://localhost:3100 within 60s",
		},
		{
			failure: "the web server can't start Firefox",
			error: "could not start Firefox: socket failed 1",
			says: "could not start Firefox: socket failed 1",
		},
	])("exits non-zero when $failure", async ({ error, says }) => {
		if (error)
			starts.mockImplementation(() => {
				throw new Error(error);
			});
		browsersAre([user]);
		await browserOpen({ server });
		expect(printed).toHaveBeenCalledWith(expect.stringContaining(says));
		expect(process.exitCode).toBe(1);
		expect(request).not.toHaveBeenCalled();
		expect(browserStatus).not.toHaveBeenCalled();
	});
});
