import { z } from "zod";

export const browserRequestSchema = z.object({
	/** Names the open prompt when asking for it to be shown in Firefox. */
	prompt: z.string(),
	/** Completes "let assist …". */
	wants: z.string(),
	domain: z.string().optional(),
	doing: z.string().optional(),
	tab: z.string().optional(),
	browser: z.string(),
	/** `firefox`: Firefox needs its own click. `outdated`: the extension takes no answer from the pane. */
	allowIn: z.enum(["pane", "firefox", "outdated"]),
});

export type BrowserRequestDetails = z.infer<typeof browserRequestSchema>;

export const BROWSER_ANSWER_KEY = "browserAnswer";

export type BrowserAnswer = "allow" | "deny";
