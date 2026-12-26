const POPUP_PREFS = {
	// why: Firefox treats an agent's click as the page's own, so its popup blocker stops what the click opens
	"dom.disable_open_during_load": "false",
	// why: a popup with a set size would get its own window, which the session's commands can't reach
	"browser.link.open_newwindow.restriction": "0",
};

const PREF_LINE = /^\s*user_pref\(\s*["']([^"']+)["']\s*,\s*(.*?)\s*\)\s*;/gm;

/** The lines to add to a Firefox preferences file for popups to open as tabs in the session's window. */
export function missingPopupPrefs(prefs: string): string[] {
	const values = new Map(
		[...prefs.matchAll(PREF_LINE)].map(([, name, value]) => [name, value]),
	);
	return Object.entries(POPUP_PREFS)
		.filter(([name, value]) => values.get(name) !== value)
		.map(([name, value]) => `user_pref("${name}", ${value});`);
}
