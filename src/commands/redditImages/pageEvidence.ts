import { knownPhrases } from "./knownPhrases";
import { visiblePage } from "./visiblePage";

function knownPool(pool?: string) {
	if (pool === "logged-in" || pool === "logged-out") return pool;
	return pool ? "other" : "unknown";
}

/** What a page showed, reduced to known phrases and flags that are safe to keep. */
export function pageEvidence(html: string, url: string) {
	const snapshot = html.trim() !== "";
	const page = visiblePage(html);
	return {
		snapshot,
		hasTitle: snapshot ? page.title !== "" : null,
		title: knownPhrases(page.title),
		wording: knownPhrases(page.text),
		controls: knownPhrases(page.controls),
		loginButton: snapshot ? page.loginButton : null,
		pool: knownPool(page.pool),
		challengeMarker: URL.canParse(url)
			? new URL(url).searchParams.has("js_challenge")
			: null,
	} as const;
}
