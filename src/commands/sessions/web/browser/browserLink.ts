import { detectPlatform } from "../../../../lib/detectPlatform";
import { loadConfig } from "../../../../shared/loadConfig";
import { isFirefoxRunning } from "../../../extension/firefox/isFirefoxRunning";
import { resolveFirefoxPath } from "../../../extension/firefox/resolveFirefoxPath";
import { createBrowserLink } from "./createBrowserLink";
import { handBackFocus } from "./handBackFocus";
import { raiseMarkedWindow } from "./raiseMarkedWindow";
import { macTiler } from "./windowTiles/macos/macTiler";
import { windowsTiler } from "./windowTiles/windowsTiler";

const platform = detectPlatform();
const onWindows = { raiseMarked: raiseMarkedWindow, tiler: windowsTiler };
const windowControls: Record<string, typeof onWindows | undefined> = {
	wsl: onWindows,
	windows: onWindows,
	macos: { raiseMarked: () => handBackFocus(), tiler: macTiler },
};

export const browserLink = createBrowserLink({
	...windowControls[platform],
	firefoxState: async () => {
		const path = resolveFirefoxPath(
			platform,
			loadConfig().browser?.firefoxPath,
		);
		return { path, running: await isFirefoxRunning(platform, path) };
	},
});
