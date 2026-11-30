import type { RefineEvent } from "./refineEventRequestSchema";
import { refineStoryRef } from "./refineStoryRef";

type StructureEvent = Extract<
	RefineEvent,
	{ kind: "move" | "story" | "order" }
>;

const STORY_ACTIONS = {
	added: (ref: string) =>
		`Added ${ref} to the set. It is not on GitHub until Create on GitHub is pressed.`,
	dropped: (ref: string) =>
		`Dropped ${ref} from the set before it was created. Nothing was written to GitHub.`,
	"to-close": (ref: string) =>
		`Marked ${ref} to close as not planned. It stays open until Close is pressed in the pane.`,
	kept: (ref: string) => `Kept ${ref}; it is no longer marked to close.`,
	closed: (ref: string) =>
		`Closed ${ref} on GitHub as not planned and took it off the epic.`,
	created: (ref: string) =>
		`Created ${ref} on GitHub, as a sub-issue of the epic when there is one.`,
} as const;

function orderPrompt(event: Extract<RefineEvent, { kind: "order" }>): string {
	const list = event.stories
		.map((story, i) => `${i + 1}. ${refineStoryRef(story)}`)
		.join("\n");
	return event.saved
		? `Saved this story order to the epic's sub-issues on GitHub:\n${list}`
		: `Reordered the stories in the pane (not saved to GitHub yet):\n${list}`;
}

export function refineStructurePrompt(event: StructureEvent): string {
	if (event.kind === "order") return orderPrompt(event);
	const ref = refineStoryRef(event);
	if (event.kind === "story") return STORY_ACTIONS[event.action](ref);
	return `Moved criterion ${event.criterion} "${event.text}" from ${ref} to ${refineStoryRef(event.to)}. Take this as both stories' current criteria.`;
}
