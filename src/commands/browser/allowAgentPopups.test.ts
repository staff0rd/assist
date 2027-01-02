import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { firefoxDataDir } from "../extension/firefox/firefoxDataDir";
import { allowAgentPopups } from "./allowAgentPopups";
import { reportPopupRestart } from "./reportPopupRestart";

vi.mock("../../lib/detectPlatform", () => ({ detectPlatform: () => "macos" }));
vi.mock("../extension/firefox/firefoxDataDir", () => ({
	firefoxDataDir: vi.fn(),
}));

const BLOCKER = 'user_pref("dom.disable_open_during_load", false);';
const RESTRICTION = 'user_pref("browser.link.open_newwindow.restriction", 0);';
const BOTH = `${BLOCKER}\n${RESTRICTION}\n`;

describe("allowAgentPopups", () => {
	const browser = { agentProfile: "agent" };
	let dataDir: string;
	let agentDir: string;
	let homeDir: string;
	let logged: ReturnType<typeof vi.spyOn>;

	const userJs = () => readFileSync(join(agentDir, "user.js"), "utf8");

	beforeEach(() => {
		dataDir = mkdtempSync(join(tmpdir(), "assist-popups-"));
		agentDir = join(dataDir, "Profiles", "x1.agent");
		homeDir = join(dataDir, "Profiles", "x2.home");
		mkdirSync(agentDir, { recursive: true });
		mkdirSync(homeDir);
		writeFileSync(
			join(dataDir, "profiles.ini"),
			"[Profile0]\nName=home\nIsRelative=1\nPath=Profiles/x2.home\n\n[Profile1]\nName=agent\nIsRelative=1\nPath=Profiles/x1.agent\n",
		);
		vi.mocked(firefoxDataDir).mockReturnValue(dataDir);
		logged = vi.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		rmSync(dataDir, { recursive: true });
	});

	it("writes the settings once, only in the agent profile", () => {
		expect(allowAgentPopups(browser)).toEqual({ profileDir: agentDir });
		allowAgentPopups(browser);
		expect(userJs()).toBe(BOTH);
		expect(() => readFileSync(join(homeDir, "user.js"))).toThrow("ENOENT");
	});

	it("keeps other settings and overrides a different value", () => {
		const own = `user_pref("a.b", 1);\n${RESTRICTION}\nuser_pref("dom.disable_open_during_load", true);`;
		writeFileSync(join(agentDir, "user.js"), own);
		allowAgentPopups(browser);
		expect(userJs()).toBe(`${own}\n${BLOCKER}\n`);
	});

	it("warns and changes nothing when no profile has that name", () => {
		expect(allowAgentPopups({ agentProfile: "Agent" })).toEqual({
			popupWarning: expect.stringContaining("its folder was not found"),
		});
		expect(() => userJs()).toThrow("ENOENT");
	});

	it("asks for a restart only while the running Firefox lacks the settings", async () => {
		writeFileSync(join(agentDir, "prefs.js"), `${BLOCKER}\n`);
		await reportPopupRestart(agentDir, "agent", 0);
		expect(logged).toHaveBeenCalledExactlyOnceWith(
			expect.stringContaining("restart needed: the agent profile agent"),
		);
		logged.mockClear();
		writeFileSync(join(agentDir, "prefs.js"), BOTH);
		await reportPopupRestart(agentDir, "agent", 0);
		expect(logged).not.toHaveBeenCalled();
	});

	it("says nothing about a profile on the web server's own computer", async () => {
		await reportPopupRestart(join(dataDir, "elsewhere"), "agent", 0);
		expect(logged).not.toHaveBeenCalled();
	});

	it("gives a Firefox that has just started time to save them", async () => {
		const reported = reportPopupRestart(agentDir, "agent", 5_000);
		writeFileSync(join(agentDir, "prefs.js"), BOTH);
		await reported;
		expect(logged).not.toHaveBeenCalled();
	});
});
