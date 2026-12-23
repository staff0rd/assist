import type { TranscriptMessage } from "../../../../../types";

const COMPACT_COMMAND = /^\/compact(?:\s|$)/;

/* why: Claude Code logs a typed or idle /compact after the summary it produced.
 * Folded only for display, since SdkPendingRows still needs the row to know a
 * sent /compact has landed. */
export function foldCompactCommands(
	messages: TranscriptMessage[],
): TranscriptMessage[] {
	return messages.filter(
		(m, i) =>
			m.role !== "user" ||
			messages[i - 1]?.role !== "compaction" ||
			!COMPACT_COMMAND.test(m.text),
	);
}
