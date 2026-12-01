import type { RefinePreviewStory } from "../../../../../../../github/issue/refine/RefinePreview";
import { criterionTexts } from "./criterionTexts";
import { loadRefineDraft } from "./loadRefineDraft";
import { refineDraftKey } from "./refineDraftKey";
import { renestedDraft } from "./renestedDraft";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { nestedCriterionRows } from "./nestedCriterionRows";
import { storySnapshot } from "./storySnapshot";

export function toStoryDraft(story: RefinePreviewStory): RefineStoryDraft {
	const storageKey = refineDraftKey(story);
	const criteria = story.criteria.flatMap(nestedCriterionRows);
	const texts = criterionTexts({ criteria });
	const draft: RefineStoryDraft = {
		id: `${story.repo}#${story.number}`,
		number: story.number,
		repo: story.repo,
		title: story.title,
		narrative: story.narrative ?? { asA: "", iWant: "", soThat: "" },
		criteria,
		verdicts: {},
		threads: {},
		flags: Object.fromEntries(
			(story.flags ?? []).map(({ criterion, ...flag }) => [
				texts[criterion - 1],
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
	const saved = loadRefineDraft(storageKey);
	return {
		...draft,
		...(saved && renestedDraft(saved)),
		githubSnapshot,
	};
}
