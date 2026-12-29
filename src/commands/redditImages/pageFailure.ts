import { z } from "zod";
import { failureScreenshot } from "./failureScreenshot";
import { safeRedditUrl } from "./safeRedditUrl";

export const interactive = [
	"prove your humanity",
	"click to verify",
	"verify you are human",
	"verify you are a human",
	"verify that you are human",
	"click the checkbox",
	"complete the security check",
	"verify you're human",
	"i'm not a robot",
	"i am not a robot",
	"complete the captcha",
	"press and hold",
	"confirm you're human",
];
export const automatic = [
	"checking your browser",
	"verifying your browser",
	"verifying you are human",
	"verifying you're human",
	"automatic verification",
	"checking if you are human",
	"checking if you're human",
	"verifying that you are human",
	"verifying you are a human",
	"performing security verification",
	"please wait while we verify",
	"checking if the site connection is secure",
];
export const denied = [
	"blocked by network security",
	"whoa there, pardner",
	"too many requests",
	"you've been blocked",
	"access denied",
];
export const phrases = [
	...interactive,
	...automatic,
	...denied,
	"security check",
	"security verification",
	"just a moment",
	"please wait",
	"captcha",
	"challenge",
	"verify",
	"continue",
	"try again",
	"log in",
	"sign in",
	"log out",
	"sign out",
	"reddit",
	"what the frockk",
	"whatthefrockk",
];
/** Why no snapshot was taken; a stop reason that starts with one of these is safe to keep. */
export const snapshotReasons = [
	"the agent browser is not connected",
	"the assist web server is unreachable",
	"the assist web server did not answer",
	"the assist web server refused the request",
	"the tab crashed",
	"agent browser request failed",
	"assist is not allowed on reddit.com in the agent browser",
	"the Reddit page did not start loading in the agent browser",
	"the agent browser did not say which tab it opened",
	"Reddit snapshot unavailable",
] as const;
const labels = z.array(z.enum(phrases)).max(8);
export const inspect = "Inspect Reddit in the agent browser before retrying.";
export const pageFailure = z.object({
	at: z.number(),
	url: z.string().optional().transform(safeRedditUrl),
	snapshot: z.boolean(),
	/** Whether the page had a title at all, since `title` keeps only recognised phrases; null when unknown. */
	hasTitle: z.boolean().nullable().default(null),
	title: labels,
	wording: labels,
	controls: labels,
	pool: z.enum(["logged-in", "logged-out", "other", "unknown"]),
	loginButton: z.boolean().nullable(),
	challengeMarker: z.boolean().nullable(),
	interaction: z.enum(["required", "automatic", "unknown"]),
	reason: z.enum([
		"Reddit requested an interactive check",
		"Reddit is verifying the browser automatically",
		"Reddit blocked the request",
		"Reddit redirected away from the feed",
		"Reddit is signed in",
		"could not confirm a signed-out Reddit feed",
		"the Reddit feed had no matching posts",
		"could not tell which Reddit page comes next",
		...snapshotReasons,
	]),
	nextAction: z.enum([
		inspect,
		"Sign out of Reddit in the agent browser.",
		"Retry later.",
		"Check agent browser access to Reddit and retry.",
	]),
	/** Absent from failures saved before screenshots were kept. */
	screenshot: failureScreenshot.optional().catch(undefined),
});
export type PageFailure = z.infer<typeof pageFailure>;
