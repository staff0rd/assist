import type { RefineCriterionUpdate } from "../../../../../../shared/RefineCriterionUpdate";
import { subtreeEnd } from "../../../../AcceptanceCriteriaOutline/subtreeEnd";
import { criterionTexts } from "./criterionTexts";
import { nestedCriterionRows } from "./nestedCriterionRows";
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
	if (at === undefined || !old) return story;
	const rows = nestedCriterionRows(revised);
	const criteria = [...story.criteria];
	criteria.splice(at, subtreeEnd(criteria, at) - at, ...rows);
	const cleared = withVerdict(story, old.text.trim(), null);
	return withVerdict({ ...cleared, criteria }, rows[0].text.trim(), null);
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
