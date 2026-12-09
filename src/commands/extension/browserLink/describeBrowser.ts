import type { BrowserIdentity } from "./types";

export function describeBrowser(browser: BrowserIdentity): string {
	return `${browser.name} (id ${browser.id})`;
}
