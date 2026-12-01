import type { RefinePreviewStory } from "../../../../../../../github/issue/refine/RefinePreview";
import { loadRefineDraft } from "./loadRefineDraft";
import { refineDraftKey } from "./refineDraftKey";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storySnapshot } from "./storySnapshot";

export function toStoryDraft(story: RefinePreviewStory): RefineStoryDraft {
	const storageKey = refineDraftKey(story);
	const draft: RefineStoryDraft = {
		id: `${story.repo}#${story.number}`,
		number: story.number,
		repo: story.repo,
		title: story.title,
		narrative: story.narrative ?? { asA: "", iWant: "", soThat: "" },
		criteria: story.criteria.map((text) => ({ text, depth: 0 })),
		verdicts: {},
		threads: {},
		flags: Object.fromEntries(
			(story.flags ?? []).map(({ criterion, ...flag }) => [
				story.criteria[criterion - 1],
				flag,
			]),
		),
		fixes: [],
		appliedUpdates: [],
		githubSnapshot: null,
		everPushed: story.matchesGitHub,
		pushedHere: false,
		openedBody: story.openedBody,
		storageKey,
		removal: null,
	};
	const githubSnapshot = story.matchesGitHub ? storySnapshot(draft) : null;
	return { ...draft, ...loadRefineDraft(storageKey), githubSnapshot };
}
