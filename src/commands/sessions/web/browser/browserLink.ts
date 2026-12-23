import { detectPlatform } from "../../../../lib/detectPlatform";
import { isFirefoxRunning } from "../../../extension/firefox/isFirefoxRunning";
import { createBrowserLink } from "./createBrowserLink";
import { raiseMarkedWindow } from "./raiseMarkedWindow";

const platform = detectPlatform();
const reachesWindows = ["wsl", "windows"].includes(platform);

export const browserLink = createBrowserLink({
	raiseMarked: reachesWindows ? raiseMarkedWindow : undefined,
	firefoxRunning: () => isFirefoxRunning(platform),
});
