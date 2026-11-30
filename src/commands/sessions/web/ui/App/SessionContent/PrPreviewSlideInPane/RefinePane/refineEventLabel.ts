import type { RefineEvent } from "../../../../../../../github/issue/refine/refineEventRequestSchema";

const VERDICTS = { ok: "Good", work: "Needs work" } as const;

const STORY_ACTIONS = {
	added: "Added",
	dropped: "Dropped",
	"to-close": "Marked to close",
	kept: "Kept",
	closed: "Closed",
	created: "Created",
} as const;

const refOf = (story: { number: number; title?: string }) =>
	story.number > 0
		? `#${story.number}`
		: `new story${story.title ? ` "${story.title}"` : ""}`;

export function refineEventLabel(event: RefineEvent): string {
	if (event.kind === "order")
		return event.saved ? "Saved the story order" : "Reordered the stories";
	const ref = refOf(event);
	if (event.kind === "edit") return `Edited ${ref}`;
	if (event.kind === "fix")
		return `${event.undone ? "Undid" : "Used"} "${event.label}" on ${ref} criterion ${event.criterion}`;
	if (event.kind === "story") return `${STORY_ACTIONS[event.action]} ${ref}`;
	if (event.kind === "move")
		return `Moved criterion ${event.criterion} from ${ref} to ${refOf(event.to)}`;
	const verdict = event.verdict ? VERDICTS[event.verdict] : "Verdict cleared";
	const note = event.note?.trim() ? " with note" : "";
	return `${verdict}${note} on ${ref} criterion ${event.criterion}`;
}
