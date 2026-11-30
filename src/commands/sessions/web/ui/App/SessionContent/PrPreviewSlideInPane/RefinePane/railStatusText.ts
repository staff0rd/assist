import { refineStatusLabel } from "./refineStatusLabel";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

const REMOVAL_LABELS = { "to-close": "To close", closed: "Closed" } as const;

export function railStatusText(story: RefineStoryDraft): string {
	const ref = story.number > 0 ? `#${story.number}` : "New";
	const status = story.removal
		? REMOVAL_LABELS[story.removal]
		: refineStatusLabel[refineStoryStatus(story)];
	return `${ref} · ${status}`;
}
