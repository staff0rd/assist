import { join } from "node:path";

/** Relative to the store dir. */
export function slackSessionDir(sessionId: string): string {
	return join("slack", "sessions", encodeURIComponent(sessionId));
}
