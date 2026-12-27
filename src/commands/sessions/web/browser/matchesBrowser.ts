import { describeBrowser } from "../../../extension/browserLink/describeBrowser";
import type { BrowserIdentity } from "../../../extension/browserLink/types";

/** Whether a `--browser` value names this browser, by its id or part of its description. */
export function matchesBrowser(
	browser: BrowserIdentity,
	choice: string,
): boolean {
	const wanted = choice.trim().toLowerCase();
	return (
		browser.id.toLowerCase() === wanted ||
		describeBrowser(browser).toLowerCase().includes(wanted)
	);
}
