import { type Dispatch, type SetStateAction, useEffect } from "react";
import type { RefineCriterionUpdate } from "../../../../../../shared/RefineCriterionUpdate";
import { applyRefineUpdate } from "./applyRefineUpdate";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function useApplyRefineUpdates(
	updates: RefineCriterionUpdate[] | undefined,
	setStories: Dispatch<SetStateAction<RefineStoryDraft[]>>,
): void {
	useEffect(() => {
		if (updates?.length)
			setStories((prev) =>
				prev.map((story) => updates.reduce(applyRefineUpdate, story)),
			);
	}, [updates, setStories]);
}
