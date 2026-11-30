import type { RefineOutcomeStory } from "../../../../../../../github/issue/refine/RefinePreview";
import { criterionTexts } from "./criterionTexts";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

export function refineOutcome(
	stories: RefineStoryDraft[],
): RefineOutcomeStory[] {
	return stories.map((story) => ({
		number: story.number,
		repo: story.repo,
		pushed: refineStoryStatus(story) === "pushed",
		verdicts: criterionTexts(story).map((text) => story.verdicts[text] ?? null),
	}));
}
