import { z } from "zod";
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
const labels = z.array(z.enum(phrases)).max(8);
export const inspect = "Inspect Reddit in the agent browser before retrying.";
export const pageFailure = z.object({
	at: z.number(),
	url: z.string().optional().transform(safeRedditUrl),
	snapshot: z.boolean(),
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
		"Reddit snapshot unavailable",
	]),
	nextAction: z.enum([
		inspect,
		"Sign out of Reddit in the agent browser.",
		"Retry later.",
		"Check agent browser access to Reddit and retry.",
	]),
});
export type PageFailure = z.infer<typeof pageFailure>;
