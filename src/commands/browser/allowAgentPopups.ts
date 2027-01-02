import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { detectPlatform } from "../../lib/detectPlatform";
import type { AgentPopups } from "../extension/browserLink/types";
import { firefoxProfileDir } from "../extension/firefox/firefoxProfileDir";
import { missingPopupPrefs } from "../extension/firefox/missingPopupPrefs";
import { readProfileFile } from "../extension/firefox/readProfileFile";
import { resolveFirefoxPath } from "../extension/firefox/resolveFirefoxPath";

function addPrefs(profileDir: string): void {
	const current = readProfileFile(profileDir, "user.js");
	const missing = missingPopupPrefs(current);
	if (missing.length === 0) return;
	const gap = current === "" || current.endsWith("\n") ? "" : "\n";
	appendFileSync(join(profileDir, "user.js"), `${gap}${missing.join("\n")}\n`);
}

/** Lets pages in the agent profile open popups from its next start, giving the profile's folder, or a warning when it can't. */
export function allowAgentPopups({
	agentProfile,
	firefoxPath,
}: {
	agentProfile: string;
	firefoxPath?: string;
}): AgentPopups {
	const platform = detectPlatform();
	const path = resolveFirefoxPath(platform, firefoxPath);
	try {
		const dir = firefoxProfileDir(platform, path, agentProfile);
		if (!dir) throw new Error("its folder was not found on this computer");
		addPrefs(dir);
		return { profileDir: dir };
	} catch (error) {
		return {
			popupWarning: `could not allow popups in the agent profile ${agentProfile}: ${error instanceof Error ? error.message : String(error)}. Sign-in popups that \`assist browser click\` opens may be blocked`,
		};
	}
}
