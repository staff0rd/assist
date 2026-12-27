import type {
	ConversationEvent,
	ConversationReader,
} from "../../../shared/harnessAdapters/types";
import { parseRolloutEntry } from "./codex/parseRolloutEntry";
import { eventTranscriptMessages } from "./eventTranscriptMessages";
import { takeClosedRows } from "./takeClosedRows";
import type { TranscriptEcho } from "./TranscriptEcho";
import type { TranscriptMessage } from "./TranscriptMessage";
import { browserDenial } from "./browserDenial";
import { parseBrowserResult } from "./parseBrowserResult";
import { claimReply } from "./claimReply";

export type { TranscriptMessage };

/* why: a pane reply is recorded at decision time, before its deferred result
 * is delivered, so the delivered message is the first of that command's
 * results at or after the reply. A reply's command may be just the leading
 * words of the delivered label (e.g. `backlog` for `backlog add-phase a1`). Older unclaimed replies for the command
 * (e.g. their session ended before delivery) are dropped so they never
 * replace a later result. */

export function transcriptMessages(
	reader: ConversationReader,
	lines: string[],
	replies: TranscriptEcho[] = [],
): TranscriptMessage[] {
	const entries = lines.flatMap((line) => {
		const entry = line.trim() ? parseRolloutEntry(line) : null;
		return entry ? [entry as Record<string, unknown>] : [];
	});
	const sorted = [...replies].sort((a, b) => a.at.localeCompare(b.at));
	const unclaimed = sorted.filter((echo) => !echo.closed);
	const closed = sorted.filter((echo) => echo.closed);
	const rows = reader
		.events(entries)
		.flatMap((event) => [
			...(event.at ? takeClosedRows(closed, event.at) : []),
			...eventRows(event, unclaimed),
		]);
	return [...rows, ...takeClosedRows(closed)];
}

function eventRows(
	event: ConversationEvent,
	unclaimed: TranscriptEcho[],
): TranscriptMessage[] {
	if (event.kind !== "message" || event.role !== "user")
		return eventTranscriptMessages(event);
	const reply = claimReply(unclaimed, event);
	const result =
		reply && browserDenial.matches(reply.text)
			? undefined
			: parseBrowserResult(event.text);
	if (reply || result)
		return [
			{
				role: "user",
				text: reply?.text ?? "",
				...(result && { result }),
				...(reply?.replies && { replies: reply.replies }),
				sent: event.text,
				...(event.uuid && { uuid: event.uuid }),
				...(event.rewindTo && { rewindTo: event.rewindTo }),
			},
		];
	return eventTranscriptMessages(event);
}
