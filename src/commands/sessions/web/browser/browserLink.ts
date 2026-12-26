import { detectPlatform } from "../../../../lib/detectPlatform";
import { loadConfig } from "../../../../shared/loadConfig";
import { isFirefoxRunning } from "../../../extension/firefox/isFirefoxRunning";
import { resolveFirefoxPath } from "../../../extension/firefox/resolveFirefoxPath";
import { createBrowserLink } from "./createBrowserLink";
import { handBackFocus } from "./handBackFocus";
import { raiseMarkedWindow } from "./raiseMarkedWindow";
import { windowsTiler } from "./windowTiles/windowsTiler";

const platform = detectPlatform();
const reachesWindows = ["wsl", "windows"].includes(platform);

export const browserLink = createBrowserLink({
	raiseMarked: reachesWindows
		? raiseMarkedWindow
		: platform === "macos"
			? () => handBackFocus()
			: undefined,
	tiler: reachesWindows ? windowsTiler : undefined,
	firefoxState: async () => {
		const path = resolveFirefoxPath(
			platform,
			loadConfig().browser?.firefoxPath,
		);
		return { path, running: await isFirefoxRunning(platform, path) };
	},
});
