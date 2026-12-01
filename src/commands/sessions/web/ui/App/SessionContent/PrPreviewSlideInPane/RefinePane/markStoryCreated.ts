import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storySnapshot } from "./storySnapshot";

export function markStoryCreated(
	stories: RefineStoryDraft[],
	sent: RefineStoryDraft,
	number: number,
	body: string,
): RefineStoryDraft[] {
	const created = { ...sent, number };
	const snapshot = storySnapshot(created);
	return stories.map((story) =>
		story.id === sent.id
			? {
					...story,
					number,
					githubSnapshot: snapshot,
					everPushed: true,
					pushedHere: true,
					openedBody: body,
				}
			: story,
	);
}
