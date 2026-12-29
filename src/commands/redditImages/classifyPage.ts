import { signedOutFeed } from "./signedOutFeed";
import type { CollectionStopError } from "./CollectionStopError";
import type { pageEvidence } from "./pageEvidence";
import {
	automatic,
	denied,
	interactive,
	inspect,
	type PageFailure,
} from "./pageFailure";

type Decision = [
	CollectionStopError["kind"],
	PageFailure["reason"],
	PageFailure["nextAction"]?,
	PageFailure["interaction"]?,
];

function feedUrl(url: string) {
	if (!URL.canParse(url)) return false;
	const { origin, pathname } = new URL(url);
	return (
		origin === "https://www.reddit.com" &&
		/^\/r\/whatthefrockk(?:\/new)?\/?$/i.test(pathname)
	);
}

function checkPrompt(labels: string[]): Decision | undefined {
	if (labels.some((label) => interactive.includes(label)))
		return [
			"blocked",
			"Reddit requested an interactive check",
			inspect,
			"required",
		];
	if (labels.some((label) => denied.includes(label)))
		return ["blocked", "Reddit blocked the request"];
	if (labels.some((label) => automatic.includes(label)))
		return [
			"unavailable",
			"Reddit is verifying the browser automatically",
			"Retry later.",
			"automatic",
		];
	return undefined;
}

export function classifyPage(
	e: ReturnType<typeof pageEvidence>,

	url: string,
): Decision | undefined {
	if (!e.snapshot)
		return [
			"unavailable",
			"Reddit snapshot unavailable",
			"Check agent browser access to Reddit and retry.",
		];
	const labels = [...e.title, ...e.wording, ...e.controls];
	const check = checkPrompt(labels);
	if (check) return check;
	if (!feedUrl(url)) return ["blocked", "Reddit redirected away from the feed"];
	if (e.pool === "logged-in")
		return [
			"signed-in",
			"Reddit is signed in",
			"Sign out of Reddit in the agent browser.",
		];
	if (!signedOutFeed(e, labels))
		return ["unavailable", "could not confirm a signed-out Reddit feed"];
	return undefined;
}
