import type { RewindReply } from "../App/SessionContent/SessionArea/TranscriptArea/useRewindMessage";
import { createReplyRegistry } from "./createReplyRegistry";

export const rewindReplies = createReplyRegistry<RewindReply>("rewind", {
	ok: false,
	reason: "the daemon didn't answer",
});
