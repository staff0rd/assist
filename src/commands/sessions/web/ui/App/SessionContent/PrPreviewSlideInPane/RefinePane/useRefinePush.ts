import { type Dispatch, type SetStateAction, useState } from "react";
import { refineApiPaths } from "../../../../../../../github/issue/refine/refineApiPaths";
import type {
	RefinePushResult,
	RefineStoryDiff,
} from "../../../../../../../github/issue/refine/RefinePreview";
import { markStoryPushed } from "./markStoryPushed";
import type { RefinePushReview } from "./RefinePushReview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { useRefineRequest } from "./useRefineRequest";

export function useRefinePush(
	stories: RefineStoryDraft[],
	setStories: Dispatch<SetStateAction<RefineStoryDraft[]>>,
	node: string | undefined,
) {
	const { request, ...state } = useRefineRequest(node);
	const [review, setReview] = useState<RefinePushReview | null>(null);

	const openReview = async (index: number) => {
		const diff = await request<RefineStoryDiff>(
			refineApiPaths.diff,
			stories[index],
		);
		if (diff) setReview({ ...diff, index });
	};

	const approve = async () => {
		if (!review) return;
		const story = stories[review.index];
		const result = await request<RefinePushResult>(refineApiPaths.push, story);
		if (result?.status === "changed")
			return setReview({ ...result, index: review.index });
		setReview(null);
		if (result)
			setStories((prev) =>
				markStoryPushed(prev, review.index, story, result.body),
			);
	};

	return {
		...state,
		review,
		openReview,
		approve,
		cancel: () => setReview(null),
	};
}
