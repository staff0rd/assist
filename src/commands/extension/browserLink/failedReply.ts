import type { BrowserReply } from "./types";

export const failedReply = (error: unknown): BrowserReply => ({
	ok: false,
	error: error instanceof Error ? error.message : String(error),
});
