import type { BrowserOp } from "../extension/browserLink/types";
import { browserResumeEnv } from "../sessions/shared/browserResumeEnv";
import { inDeferredRun } from "./inDeferredRun";

/** An open request, and how many requests its command had sent before it. */
type ResumeToken = { server: string; id: string; op: BrowserOp; after: number };

let sent = 0;

export const resumedRequest = {
	/** The environment in which the same command takes over this open request. */
	env: (token: ResumeToken): Record<string, string> => ({
		[browserResumeEnv]: JSON.stringify(token),
	}),
	/** Counts the command's requests, and finds the one that another process already sent. */
	next(op: BrowserOp): { after: number; resume?: ResumeToken } {
		const after = sent++;
		const given = process.env[browserResumeEnv];
		if (!given || !inDeferredRun()) return { after };
		const token = JSON.parse(given) as ResumeToken;
		if (token.after !== after) return { after };
		if (token.op !== op)
			throw new Error(
				"the command no longer matches the request that the user was asked about; run it again",
			);
		return { after, resume: token };
	},
	reset(): void {
		sent = 0;
	},
};
