import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { wslWindowsHome } from "../wslWindowsHome";
import { firefoxProfileDir } from "./firefoxProfileDir";

vi.mock("node:os", async (original) => ({
	...(await original<object>()),
	homedir: vi.fn(),
}));
vi.mock("../wslWindowsHome", () => ({ wslWindowsHome: vi.fn() }));

describe("firefoxProfileDir", () => {
	let home: string;

	beforeEach(() => {
		home = mkdtempSync(join(tmpdir(), "assist-profile-dir-"));
		vi.mocked(homedir).mockReturnValue(home);
		vi.stubEnv("XDG_CONFIG_HOME", "");
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		rmSync(home, { recursive: true });
	});

	it.each([
		{
			where: "the Windows profile from WSL",
			platform: "wsl",
			path: String.raw`C:\firefox.exe`,
			data: ["AppData", "Roaming", "Mozilla", "Firefox"],
		},
		{
			where: "~/.mozilla on Linux",
			platform: "linux",
			path: "/usr/lib/firefox",
			data: [".mozilla", "firefox"],
		},
		{
			where: "the config folder on Linux",
			platform: "linux",
			path: "/usr/lib/firefox",
			data: [".config", "mozilla", "firefox"],
		},
	])("finds $where", ({ platform, path, data }) => {
		vi.mocked(wslWindowsHome).mockReturnValue(home);
		const dataDir = join(home, ...data);
		mkdirSync(dataDir, { recursive: true });
		writeFileSync(
			join(dataDir, "profiles.ini"),
			"[Profile0]\nName=agent\nIsRelative=1\nPath=Profiles/x1.agent\n",
		);
		expect(firefoxProfileDir(platform, path, "agent")).toBe(
			join(dataDir, "Profiles", "x1.agent"),
		);
		expect(firefoxProfileDir(platform, path, "other")).toBeUndefined();
	});
});
