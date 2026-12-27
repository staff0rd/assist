import { appendFileSync } from "node:fs";
import { join } from "node:path";

/** Has a profile that is not running reopen its windows and tabs on its next start only. Firefox clears the setting when it uses it. */
export function reopenTabsOnce(profileDir: string): void {
	// why: not user.js, which Firefox applies on every start
	appendFileSync(
		join(profileDir, "prefs.js"),
		'\nuser_pref("browser.sessionstore.resume_session_once", true);\n',
	);
}
