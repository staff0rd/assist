import { useEffect } from "react";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { saveRefineDraft } from "./saveRefineDraft";
import { saveRefinePane } from "./saveRefinePane";

export function useSaveRefinePane(
	key: string,
	stories: RefineStoryDraft[],
	savedOrder: string[],
): void {
	useEffect(() => {
		stories.forEach(saveRefineDraft);
		saveRefinePane(key, {
			added: stories.filter((story) => !story.storageKey),
			order: stories.map((story) => story.id),
			savedOrder,
		});
	}, [key, stories, savedOrder]);
}
