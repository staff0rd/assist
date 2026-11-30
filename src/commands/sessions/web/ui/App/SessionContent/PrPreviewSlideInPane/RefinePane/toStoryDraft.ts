import type { RefinePreviewStory } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storySnapshot } from "./storySnapshot";

export function toStoryDraft(story: RefinePreviewStory): RefineStoryDraft {
	const draft: RefineStoryDraft = {
		number: story.number,
		repo: story.repo,
		title: story.title,
		narrative: story.narrative ?? { asA: "", iWant: "", soThat: "" },
		criteria: story.criteria.map((text) => ({ text, depth: 0 })),
		verdicts: {},
		pushedSnapshot: null,
		everPushed: story.pushed,
		openedBody: story.openedBody,
	};
	return story.pushed
		? { ...draft, pushedSnapshot: storySnapshot(draft) }
		: draft;
}
