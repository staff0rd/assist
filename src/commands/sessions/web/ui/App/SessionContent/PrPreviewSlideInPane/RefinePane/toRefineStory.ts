import type { RefineStory } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { foldCriterionRows } from "./foldCriterionRows";
import type { RefineStoryDraft } from "./RefineStoryDraft";

const trimmed = (value: string) => value.trim();

function narrativeOf({ narrative }: RefineStoryDraft) {
	const values = {
		asA: trimmed(narrative.asA),
		iWant: trimmed(narrative.iWant),
		soThat: trimmed(narrative.soThat),
	};
	return Object.values(values).some(Boolean) ? { narrative: values } : {};
}

export function toRefineStory(story: RefineStoryDraft): RefineStory {
	return {
		number: story.number,
		repo: story.repo,
		title: trimmed(story.title),
		...narrativeOf(story),
		criteria: foldCriterionRows(story.criteria),
	};
}
