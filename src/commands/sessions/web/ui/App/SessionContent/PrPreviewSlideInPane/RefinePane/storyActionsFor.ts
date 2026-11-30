import type { RefineStoryActions } from "./RefineStoryActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storyLabel } from "./storyLabel";
import type { useRefineStructure } from "./useRefineStructure";

export function storyActionsFor(
	story: RefineStoryDraft,
	stories: RefineStoryDraft[],
	structure: ReturnType<typeof useRefineStructure>,
): RefineStoryActions {
	const targets = stories
		.filter((s) => s.id !== story.id && s.removal !== "closed")
		.map((s) => ({ id: s.id, label: storyLabel(s) }));
	return {
		criteria: {
			targets,
			move: structure.moveCriterionTo,
			add: structure.addCriterion,
		},
		remove: () => structure.removal.remove(story),
		keep: () => structure.removal.keep(story),
		close: () => void structure.removal.close(story),
	};
}
