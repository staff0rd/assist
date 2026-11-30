import { describeStoryEdits } from "./describeStoryEdits";
import { eventStory } from "./eventStory";
import { moveCriterion } from "./moveCriterion";
import type { RefinePaneState } from "./RefinePaneState";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withCriterion } from "./withCriterion";

export function useCriterionStructure(state: RefinePaneState) {
	const { stories, current } = state;
	const story = stories[current] as RefineStoryDraft | undefined;

	const addCriterion = (text: string) => {
		if (!story || !text.trim()) return;
		const next = withCriterion(story, text.trim());
		state.setStories(stories.map((s) => (s.id === story.id ? next : s)));
		state.send({
			kind: "edit",
			...eventStory(story),
			changes: describeStoryEdits(story, next),
		});
	};

	const moveCriterionTo = (index: number, toId: string | null) => {
		const moved = story && moveCriterion(stories, story.id, index, toId);
		if (!moved) return;
		state.setStories(moved.stories);
		state.send({
			kind: "move",
			...eventStory(moved.from),
			criterion: index + 1,
			text: moved.text,
			to: eventStory(moved.to),
		});
	};

	return { addCriterion, moveCriterionTo };
}
