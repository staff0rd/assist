import { detectPlatform } from "../../../../../lib/detectPlatform";
import { loadConfig } from "../../../../../shared/loadConfig";
import { firefoxProfileDir } from "../../../../extension/firefox/firefoxProfileDir";
import { profileProcess } from "../../../../extension/firefox/profileProcess";
import { quitProcess } from "../../../../extension/firefox/quitProcess";
import { reopenTabsOnce } from "../../../../extension/firefox/reopenTabsOnce";
import { resolveFirefoxPath } from "../../../../extension/firefox/resolveFirefoxPath";
import { startFirefox } from "../../../../extension/firefox/startFirefox";
import { handBackFocus } from "../handBackFocus";
import type { UpdateDeps } from "./types";

function locate(profile: string) {
	const platform = detectPlatform();
	const path = resolveFirefoxPath(platform, loadConfig().browser.firefoxPath);
	return { platform, path, dir: firefoxProfileDir(platform, path, profile) };
}

export const agentFirefox: UpdateDeps["firefox"] = {
	async processOf(profile) {
		const { platform, dir } = locate(profile);
		return dir ? profileProcess(platform, dir) : "unknown";
	},
	quit: (pid) => quitProcess(pid),
	async start(profile) {
		const { platform, path, dir } = locate(profile);
		if (dir) reopenTabsOnce(dir);
		// why: a Firefox that starts takes keyboard focus from the app in use
		if (platform === "macos") await handBackFocus().catch(() => undefined);
		return startFirefox(platform, path, ["-P", profile]);
	},
};
