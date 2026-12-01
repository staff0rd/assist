import { criterionTexts } from "./criterionTexts";
import { foldCriterionRows } from "./foldCriterionRows";
import { newStoryDraft } from "./newStoryDraft";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withCriterion } from "./withCriterion";
import { withoutCriterion } from "./withoutCriterion";

type MovedCriterion = {
	stories: RefineStoryDraft[];
	from: RefineStoryDraft;
	to: RefineStoryDraft;
	text: string;
};

export function moveCriterion(
	stories: RefineStoryDraft[],
	fromId: string,
	index: number,
	toId: string | null,
): MovedCriterion | null {
	const from = stories.find((story) => story.id === fromId);
	const text = from ? criterionTexts(from)[index] : undefined;
	if (!from || text === undefined || toId === fromId) return null;
	const target = toId
		? stories.find((story) => story.id === toId)
		: newStoryDraft(from.repo);
	if (!target) return null;
	const { [text]: flag, ...flags } = from.flags;
	const added = withCriterion(
		target,
		foldCriterionRows(from.criteria)[index],
		from.verdicts[text] ?? null,
	);
	const to = flag
		? { ...added, flags: { ...added.flags, [text]: flag } }
		: added;
	const source = { ...withoutCriterion(from, index), flags };
	const next = stories.map((story) =>
		story.id === from.id ? source : story.id === to.id ? to : story,
	);
	return {
		stories: toId ? next : [...next, to],
		from,
		to,
		text,
	};
}
