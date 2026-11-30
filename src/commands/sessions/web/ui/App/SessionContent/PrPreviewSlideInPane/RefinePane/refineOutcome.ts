import type { RefineOutcomeStory } from "../../../../../../../github/issue/refine/RefinePreview";
import { criterionTexts } from "./criterionTexts";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

function outcomeState(story: RefineStoryDraft) {
	if (story.removal) return { state: story.removal };
	if (story.storageKey) return {};
	const title = story.title.trim();
	return { title, state: story.number > 0 ? "created" : "new" } as const;
}

export function refineOutcome(
	stories: RefineStoryDraft[],
): RefineOutcomeStory[] {
	return stories.map((story) => ({
		number: story.number,
		repo: story.repo,
		...outcomeState(story),
		pushed: refineStoryStatus(story) === "pushed",
		verdicts: criterionTexts(story).map((text) => story.verdicts[text] ?? null),
	}));
}
