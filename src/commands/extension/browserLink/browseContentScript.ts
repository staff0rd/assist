import { answerBrowserProbes } from "./answerBrowserProbes";

const LOADED = "__assistBrowseLoaded";

export function browseContentScript(): void {
	const scope = globalThis as Record<string, unknown>;
	if (scope[LOADED]) return;
	scope[LOADED] = true;
	answerBrowserProbes();
}

browseContentScript();
