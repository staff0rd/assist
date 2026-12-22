import type { ShowPromptResult } from "../../../shared/ShowPromptResult";
import { createReplyRegistry } from "./createReplyRegistry";

export const browserPromptReplies = createReplyRegistry<ShowPromptResult>(
	"show-browser-prompt",
	{ ok: false, reason: "the daemon didn't answer" },
);
