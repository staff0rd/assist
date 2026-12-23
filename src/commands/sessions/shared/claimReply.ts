import type { ConversationEvent } from "../../../shared/harnessAdapters/types";
import type { TranscriptEcho } from "./TranscriptEcho";

/* why: a pane reply is recorded at decision time, before its deferred result
 * is delivered, so the delivered message is the first of that command's
 * results at or after the reply. A reply's command may be just the leading
 * words of the delivered label (e.g. `backlog` for `backlog add-phase a1`). Older unclaimed replies for the command
 * (e.g. their session ended before delivery) are dropped so they never
 * replace a later result. */
export function claimReply(
	replies: TranscriptEcho[],
	event: ConversationEvent,
): TranscriptEcho | undefined {
	if (event.kind !== "message" || event.role !== "user" || !event.at) return;
	const at = event.at;
	const label = /^`assist ([^`]+)` finished with exit code /.exec(
		event.text,
	)?.[1];
	if (!label) return;
	const matching = replies.filter(
		(reply) =>
			reply.at <= at &&
			(label === reply.command || label.startsWith(`${reply.command} `)),
	);
	const reply = matching.at(-1);
	if (!reply) return;
	for (const claimed of matching) replies.splice(replies.indexOf(claimed), 1);
	return reply;
}
