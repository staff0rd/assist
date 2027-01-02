import { existsSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import chalk from "chalk";
import { missingPopupPrefs } from "../extension/firefox/missingPopupPrefs";
import { readProfileFile } from "../extension/firefox/readProfileFile";

const POLL_MS = 500;

/** Says when the running agent profile started before popups were allowed in it. `waitMs` is how long a Firefox that has just started may take to save its settings. */
export async function reportPopupRestart(
	profileDir: string,
	agentProfile: string,
	waitMs: number,
): Promise<void> {
	// why: a web server on another computer names a folder there
	if (!existsSync(profileDir)) return;
	// why: Firefox copies user.js into prefs.js when it starts, so prefs.js shows what the running one uses
	const pending = () =>
		missingPopupPrefs(readProfileFile(profileDir, "prefs.js")).length > 0;
	const deadline = Date.now() + waitMs;
	while (pending()) {
		if (Date.now() >= deadline) {
			console.log(
				chalk.yellow(
					`restart needed: the agent profile ${agentProfile} was already running when popups were allowed in it, so sign-in popups may still be blocked. Ask the user to quit that Firefox, which every session shares, then run \`assist browser open\``,
				),
			);
			return;
		}
		await sleep(POLL_MS);
	}
}
