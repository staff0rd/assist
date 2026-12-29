import { z } from "zod";

const signinField = z.enum(["username", "password", "code"]);

export const browserRequestSchema = z.object({
	/** Names the open prompt when asking for it to be shown in Firefox. */
	prompt: z.string(),
	/** Completes "let assist …". */
	wants: z.string(),
	domain: z.string().optional(),
	doing: z.string().optional(),
	tab: z.string().optional(),
	browser: z.string(),
	/** The whole script, when that is what the request is to run. */
	script: z.string().optional(),
	/** `firefox`: Firefox needs its own click. `outdated`: the extension takes no answer from the pane. */
	allowIn: z.enum(["pane", "firefox", "outdated"]),
	/** What a sign-in asks for. The details go to the web server for `request`, never with the pane's answer. */
	signin: z
		.object({
			request: z.string(),
			host: z.string(),
			fields: z.array(signinField).min(1),
			/** Not on the page yet, so they may be left empty. */
			later: z.array(signinField).optional(),
			/** Why the user is asked again. */
			problem: z.string().optional(),
			/** The name or ID of the 1Password item to offer first. */
			item: z.string().optional(),
		})
		.optional(),
});

export type BrowserRequestDetails = z.infer<typeof browserRequestSchema>;

export const BROWSER_ANSWER_KEY = "browserAnswer";

/** `allow` is for a site or screenshots, `run` and `allow-hour` for a script. */
export const BROWSER_ANSWERS = ["allow", "run", "allow-hour", "deny"] as const;

export type BrowserAnswer = (typeof BROWSER_ANSWERS)[number];
