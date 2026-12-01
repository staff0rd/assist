import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storySnapshot } from "./storySnapshot";

export function markStoryPushed(
	stories: RefineStoryDraft[],
	index: number,
	pushed: RefineStoryDraft,
	body: string,
): RefineStoryDraft[] {
	const snapshot = storySnapshot(pushed);
	return stories.map((story, i) =>
		i === index
			? {
					...story,
					githubSnapshot: snapshot,
					everPushed: true,
					pushedHere: true,
					openedBody: body,
				}
			: story,
	);
}
