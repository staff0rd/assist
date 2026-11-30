import { useState } from "react";
import { postRefineRequest } from "./postRefineRequest";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { toRefineStory } from "./toRefineStory";

export function useRefineRequest(node: string | undefined) {
	const [pushing, setPushing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const request = async <T>(path: string, story: RefineStoryDraft) => {
		setPushing(true);
		setError(null);
		const response = await postRefineRequest<T>(
			path,
			toRefineStory(story),
			story.openedBody,
			node,
		);
		setPushing(false);
		if (!response.ok) setError(response.error);
		return response.ok ? response.data : null;
	};

	return { pushing, error, setError, request };
}
