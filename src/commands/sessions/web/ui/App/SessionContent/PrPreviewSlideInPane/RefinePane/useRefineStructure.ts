import { eventStory } from "./eventStory";
import { newStoryDraft } from "./newStoryDraft";
import type { RefinePaneState } from "./RefinePaneState";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { useCriterionStructure } from "./useCriterionStructure";
import { useRefineOrder } from "./useRefineOrder";
import { useRefineRemoval } from "./useRefineRemoval";

export function useRefineStructure(state: RefinePaneState) {
	const { stories, epic } = state;

	const addStory = () => {
		const added = newStoryDraft(epic?.repo ?? stories[0]?.repo ?? "");
		state.setStories([...stories, added]);
		state.setCurrent(stories.length);
		state.send({ kind: "story", ...eventStory(added), action: "added" });
	};

	const created = (target: RefineStoryDraft) => {
		if (epic) state.setSavedOrder((prev) => [...prev, target.id]);
		state.send({ kind: "story", ...eventStory(target), action: "created" });
	};

	return {
		addStory,
		created,
		...useCriterionStructure(state),
		order: useRefineOrder(state),
		removal: useRefineRemoval(state),
	};
}
