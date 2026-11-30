import type { RefinePreview } from "../../../../../../../github/issue/refine/RefinePreview";
import { loadRefinePane } from "./loadRefinePane";
import { onGitHubOrder } from "./onGitHubOrder";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { toStoryDraft } from "./toStoryDraft";

function inOrder(stories: RefineStoryDraft[], order: string[]) {
	const rank = (story: RefineStoryDraft) => {
		const at = order.indexOf(story.id);
		return at === -1 ? order.length : at;
	};
	return stories
		.map((story, index) => ({ story, index }))
		.sort((a, b) => rank(a.story) - rank(b.story) || a.index - b.index)
		.map(({ story }) => story);
}

export function initialRefinePane(preview: RefinePreview, key: string) {
	const saved = loadRefinePane(key);
	const stories = [
		...preview.stories.map(toStoryDraft),
		...(saved?.added ?? []),
	];
	const ordered = saved ? inOrder(stories, saved.order) : stories;
	return {
		stories: ordered,
		savedOrder: saved?.savedOrder ?? onGitHubOrder(stories),
	};
}
