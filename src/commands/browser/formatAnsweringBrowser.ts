import { describeBrowser as describe } from "../extension/browserLink/describeBrowser";
import type { BrowserIdentity } from "../extension/browserLink/types";

export function formatAnsweringBrowser(
	browser: BrowserIdentity | undefined,
	browsers: BrowserIdentity[] = [],
): string[] {
	if (!browser)
		return [
			"browser: not named (the assist web server predates browser naming; restart it)",
		];
	const others = browsers.filter((other) => other.id !== browser.id);
	const lines = [`browser: ${describe(browser)}`];
	if (others.length > 0)
		lines.push(
			`other browsers: ${others.map(describe).join(", ")} (choose one with --browser <id>)`,
		);
	return lines;
}
