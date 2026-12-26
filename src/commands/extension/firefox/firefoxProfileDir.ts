import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { wslWindowsHome } from "../wslWindowsHome";
import { firefoxDataDir } from "./firefoxDataDir";
import { isWindowsFirefox } from "./isWindowsFirefox";
import { readProfiles } from "./readProfiles";

function dataDirs(platform: string, path: string): (string | undefined)[] {
	if (platform === "wsl" && isWindowsFirefox(platform, path)) {
		const home = wslWindowsHome();
		return [home && join(home, "AppData", "Roaming", "Mozilla", "Firefox")];
	}
	if (platform === "macos" || platform === "windows")
		return [firefoxDataDir(platform)];
	const config = process.env.XDG_CONFIG_HOME || join(homedir(), ".config");
	// why: Firefox 147 moved new installs to the config folder and left existing ones in ~/.mozilla
	return [
		join(homedir(), ".mozilla", "firefox"),
		join(config, "mozilla", "firefox"),
	];
}

/** The folder of the profile with exactly this name, for the Firefox at a path. */
export function firefoxProfileDir(
	platform: string,
	path: string,
	name: string,
): string | undefined {
	for (const dataDir of dataDirs(platform, path)) {
		const profile = readProfiles(dataDir).find((each) => each.name === name);
		if (dataDir && profile) return resolve(dataDir, profile.path);
	}
	return undefined;
}
