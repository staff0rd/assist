import { detectPlatform } from "../../../../lib/detectPlatform";
import { createBrowserLink } from "./createBrowserLink";
import { raiseMarkedWindow } from "./raiseMarkedWindow";

const reachesWindows = ["wsl", "windows"].includes(detectPlatform());

export const browserLink = createBrowserLink({
	raiseMarked: reachesWindows ? raiseMarkedWindow : undefined,
});
