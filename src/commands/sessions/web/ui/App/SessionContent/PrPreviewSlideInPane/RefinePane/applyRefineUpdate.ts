import type { RefineCriterionUpdate } from "../../../../../../shared/RefineCriterionUpdate";
import { criterionTexts } from "./criterionTexts";
import { rawCriterionIndex } from "./rawCriterionIndex";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withThreadEntry } from "./withThreadEntry";
import { withVerdict } from "./withVerdict";

function reviseCriterion(
	story: RefineStoryDraft,
	index: number,
	revised: string,
): RefineStoryDraft {
	const at = rawCriterionIndex(story, index);
	const old = at === undefined ? undefined : story.criteria[at];
	if (!old) return story;
	const criteria = story.criteria.map((c, i) =>
		i === at ? { ...c, text: revised } : c,
	);
	const cleared = withVerdict(story, old.text.trim(), null);
	return withVerdict({ ...cleared, criteria }, revised.trim(), null);
}

export function applyRefineUpdate(
	story: RefineStoryDraft,
	update: RefineCriterionUpdate,
): RefineStoryDraft {
	if (
		story.repo !== update.repo ||
		story.number !== update.number ||
		story.appliedUpdates.includes(update.id)
	)
		return story;
	const index = update.criterion - 1;
	let next: RefineStoryDraft = {
		...story,
		appliedUpdates: [...story.appliedUpdates, update.id],
	};
	if (update.reply)
		next = withThreadEntry(next, index, {
			from: "agent",
			kind: "reply",
			text: update.reply,
		});
	if (update.revised) {
		next = reviseCriterion(next, index, update.revised);
		next = withThreadEntry(next, index, {
			from: "agent",
			kind: "revised",
			text: update.revised,
		});
	}
	const flagged = update.flag && criterionTexts(next)[index];
	if (update.flag && flagged)
		next = { ...next, flags: { ...next.flags, [flagged]: update.flag } };
	return next;
}
