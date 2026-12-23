import type { ConfigHelpEntry } from "../../shared/configHelp";

export const browserConfigHelp: ConfigHelpEntry[] = [
	{
		key: "browser.firefoxPath",
		setter: "assist config set browser.firefoxPath <path> --node",
		note: "the Firefox program `assist browser open` starts and whose running state `assist browser` reports; no other install is tried. Under WSL, give the Windows path (default: Firefox Developer Edition's standard install path)",
	},
];
