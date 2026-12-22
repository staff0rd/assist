import type { ContextBreakdownReply } from "../../../../../shared/ContextBreakdown";
import { createReplyRegistry } from "./createReplyRegistry";

export const contextBreakdownReplies =
	createReplyRegistry<ContextBreakdownReply>("read-context", {
		ok: false,
		reason: "read-failed",
	});
