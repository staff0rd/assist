import type {
	ConversationEvent,
	ConversationReader,
} from "../../../shared/harnessAdapters/types";
import { parseRolloutEntry } from "../shared/codex/parseRolloutEntry";

export function transcriptTextEvents(
	reader: ConversationReader,
	raw: string,
): ConversationEvent[] {
	const entries = raw.split("\n").flatMap((line) => {
		if (!line || reader.mayHoldEvents?.(line) === false) return [];
		const entry = parseRolloutEntry(line);
		return entry ? [entry as Record<string, unknown>] : [];
	});
	return reader.events(entries).filter((event) => "text" in event);
}
