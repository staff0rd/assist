import type { ConversationEvent } from "../../../shared/harnessAdapters/types";
import type { TranscriptEcho } from "./TranscriptEcho";

const resultHeader =
	/^`assist ([^`]+)` finished with exit code \d+(?: for the preview .*\(ref (\w+)\))?:/gm;

/* why: a pane reply is recorded at decision time, before its deferred result
 * is delivered, so the delivered message is the first of that command's
 * results at or after the reply. A reply's command may be just the leading
 * words of the delivered label (e.g. `backlog` for `backlog add-phase a1`). Older unclaimed replies for the command
 * (e.g. their session ended before delivery) are dropped so they never
 * replace a later result. When both sides carry the preview's reference it
 * must match too, as several results of one command can be delivered in turn. */
function claimResult(
	replies: TranscriptEcho[],
	at: string,
	label: string,
	ref: string | undefined,
): TranscriptEcho | undefined {
	const matching = replies.filter(
		(reply) =>
			reply.at <= at &&
			(!ref || !reply.ref || reply.ref === ref) &&
			(label === reply.command || label.startsWith(`${reply.command} `)),
	);
	for (const claimed of matching) replies.splice(replies.indexOf(claimed), 1);
	return matching.at(-1);
}

/* why: results queued behind a running turn are delivered joined in one
 * message. Only the first header is sure to be one, so a later one counts
 * only when a reply has its reference. */
export function claimReply(
	replies: TranscriptEcho[],
	event: ConversationEvent,
): Pick<TranscriptEcho, "text" | "replies"> | undefined {
	if (event.kind !== "message" || event.role !== "user" || !event.at) return;
	const { at, text } = event;
	const headers = [...text.matchAll(resultHeader)];
	if (headers[0]?.index !== 0) return;
	const claimed = headers.flatMap(([, label, ref], i) => {
		if (i > 0 && !replies.some((reply) => ref && reply.ref === ref)) return [];
		return claimResult(replies, at, label, ref) ?? [];
	});
	if (claimed.length < 2) return claimed[0];
	const answers = claimed.flatMap((reply) => reply.replies ?? []);
	return {
		text: claimed.map((reply) => reply.text).join("\n\n"),
		...(answers.length > 0 &&
			claimed.every((reply) => reply.replies) && { replies: answers }),
	};
}
