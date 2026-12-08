import { sendTo } from "./broadcast";
import type { Handler } from "./routed";

/** How many messages are queued for a session, across its SDK mid-turn queue and its PTY pending prompts. */
export const handleSessionQueued: Handler = (client, manager, data) => {
	const id = typeof data.sessionId === "string" ? data.sessionId : "";
	const session = manager.session(id);
	const count =
		(session?.sdkQueued?.length ?? 0) + (session?.pendingPrompts?.length ?? 0);
	sendTo(client, { type: "session-queued", count });
};
