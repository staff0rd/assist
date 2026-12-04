import type { ConversationEvent } from "./types";

type Entry = Record<string, unknown>;

const uuidOf = (entry: Entry | undefined): string | undefined =>
	typeof entry?.uuid === "string" ? entry.uuid : undefined;

const parentOf = (entry: Entry): string | undefined =>
	typeof entry.parentUuid === "string" ? entry.parentUuid : undefined;

/* why: a prompt's own pre-prompt attachments (UserPromptSubmit hook output and
 * context) chain in front of it, so rewinding to its bare parentUuid would keep
 * them; the rewind point is the nearest ancestor that is not one of those. */
export function claudeRewindPoints(entries: Entry[]) {
	const byUuid = new Map<string, Entry>();
	for (const entry of entries) {
		const uuid = uuidOf(entry);
		if (uuid) byUuid.set(uuid, entry);
	}
	const rewindTo = (entry: Entry): string | undefined => {
		const seen = new Set<string>();
		for (let id = parentOf(entry); id && !seen.has(id);) {
			seen.add(id);
			const ancestor = byUuid.get(id);
			if (!ancestor) return undefined;
			if (ancestor.type !== "attachment" && !ancestor.isMeta) return id;
			id = parentOf(ancestor);
		}
		return undefined;
	};
	return (entry: Entry, events: ConversationEvent[]): ConversationEvent[] => {
		const uuid = uuidOf(entry);
		if (!uuid) return events;
		const point = rewindTo(entry);
		return events.map((event) =>
			event.kind === "message" && event.role === "user"
				? { ...event, uuid, ...(point && { rewindTo: point }) }
				: event,
		);
	};
}
