const PROCESS_BY_BUNDLE_PREFIX: Record<string, string> = {
	"app.zen-browser.": "zen",
	"com.apple.Safari": "safari",
	"com.brave.Browser": "brave",
	"com.google.Chrome": "chrome",
	"com.microsoft.edgemac": "msedge",
	"com.operasoftware.Opera": "opera",
	"com.vivaldi.Vivaldi": "vivaldi",
	"company.thebrowser.Browser": "arc",
	"io.gitlab.librewolf": "librewolf",
	"net.waterfox.": "waterfox",
	"one.ablaze.floorp": "floorp",
	"org.chromium.Chromium": "chromium",
	"org.mozilla.": "firefox",
};

export const BROWSER_BUNDLE_PREFIXES = Object.keys(PROCESS_BY_BUNDLE_PREFIX);

/** The name `visibleBrowsers` knows a browser's process by, or nothing for another app. */
export function browserProcess(bundleId: string): string {
	const prefix = BROWSER_BUNDLE_PREFIXES.find((start) =>
		bundleId.startsWith(start),
	);
	return prefix ? PROCESS_BY_BUNDLE_PREFIX[prefix] : "";
}
