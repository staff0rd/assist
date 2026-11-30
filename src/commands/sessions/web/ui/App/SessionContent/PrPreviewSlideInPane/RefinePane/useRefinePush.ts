import { type Dispatch, type SetStateAction, useState } from "react";
import { pushRefineStory } from "./pushRefineStory";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storySnapshot } from "./storySnapshot";
import { toRefineStory } from "./toRefineStory";

export function useRefinePush(
	setStories: Dispatch<SetStateAction<RefineStoryDraft[]>>,
	node: string | undefined,
) {
	const [pushing, setPushing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const push = async (index: number, story: RefineStoryDraft) => {
		setPushing(true);
		setError(null);
		const failure = await pushRefineStory(toRefineStory(story), node);
		setPushing(false);
		if (failure) {
			setError(failure);
			return;
		}
		const snapshot = storySnapshot(story);
		setStories((prev) =>
			prev.map((s, i) =>
				i === index ? { ...s, pushedSnapshot: snapshot, everPushed: true } : s,
			),
		);
	};

	return { pushing, error, setError, push };
}
