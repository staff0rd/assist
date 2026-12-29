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
		note: "the Firefox profile kept for agents, which `assist browser` commands go to without --browser and `assist browser open` creates if it is missing and starts. Sign-ins and site permissions given there are kept. `assist browser open` turns off its popup blocker, so name a profile used only by agents (default: assist-agent)",
	},
	{
		key: "browser.logins",
		setter:
			'assist config set browser.logins \'{"<name>":{"item":"<item>","use":"<when>"}}\'',
		note: "named logins for sites that have several, each kept signed in separately in its own container by `assist browser tabs --open <url> --login <name>`. `item` is the 1Password item's name or ID, never a username or password; `use` tells an agent when to choose the login. In a web session, `assist browser signin` in that container only offers the item first, and the user chooses. Set it for one repo, in the repo's assist.yml or under its entry in ~/.assist.yml, or for every repo at the top level of ~/.assist.yml. Setting it replaces every login in that file, so edit the file to add one",
	},
	{
		key: "browser.opPath",
		setter: "assist config set browser.opPath <path> --node",
		note: "the 1Password CLI that reads a site's login for `assist browser signin`. In a web session the web server runs it, for Fill from 1Password in the preview pane, so set it on the computer the user is at, not the one running Firefox; elsewhere the command runs it (default: `op` on PATH, then under WSL the Windows `op.exe` on PATH, which the 1Password desktop app can unlock)",
	},
];
