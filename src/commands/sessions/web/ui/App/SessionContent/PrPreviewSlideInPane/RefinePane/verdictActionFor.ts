import type { RefineEvent } from "../../../../../../../github/issue/refine/refineEventRequestSchema";
import { eventStory } from "./eventStory";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";
import { withThreadEntry } from "./withThreadEntry";
import { withVerdict } from "./withVerdict";

export function verdictActionFor(
	story: RefineStoryDraft | undefined,
	change: (story: RefineStoryDraft) => void,
	send: (event: RefineEvent) => unknown,
): RefineVerdictAction {
	return (index, text, value, note) => {
		if (!story) return;
		const trimmed = note?.trim();
		let next = withVerdict(story, text, value);
		if (trimmed)
			next = withThreadEntry(next, index, {
				from: "you",
				kind: "note",
				text: trimmed,
			});
		change(next);
		if (value === "work" && note === undefined) return;
		send({
			kind: "verdict",
			...eventStory(story),
			criterion: index + 1,
			text,
			verdict: value,
			...(trimmed ? { note: trimmed } : {}),
		});
	};
}
