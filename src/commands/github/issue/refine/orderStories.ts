import { storyKey } from "./storyKey";

export function orderStories<T extends { repo: string; number: number }>(
	stories: T[],
	subIssueOrder: string[],
): T[] {
	const rank = (story: T) => {
		const index = subIssueOrder.indexOf(storyKey(story));
		return index === -1 ? subIssueOrder.length : index;
	};
	return stories
		.map((story, index) => ({ story, index, rank: rank(story) }))
		.sort((a, b) => a.rank - b.rank || a.index - b.index)
		.map(({ story }) => story);
}
