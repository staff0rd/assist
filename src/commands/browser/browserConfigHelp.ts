import type { ConfigHelpEntry } from "../../shared/configHelp";

export const browserConfigHelp: ConfigHelpEntry[] = [
	{
		key: "browser.firefoxPath",
		setter: "assist config set browser.firefoxPath <path> --node",
		note: "the Firefox program `assist browser open` starts and whose running state `assist browser` reports; no other install is tried. Under WSL, give the Windows path (default: Firefox Developer Edition's standard install path)",
	},
	{
		key: "browser.agentProfile",
		setter: "assist config set browser.agentProfile <name>",
		note: "the Firefox profile kept for agents, which `assist browser` commands go to without --browser and `assist browser open` creates if it is missing and starts. Sign-ins and site permissions given there are kept (default: assist-agent)",
	},
];
