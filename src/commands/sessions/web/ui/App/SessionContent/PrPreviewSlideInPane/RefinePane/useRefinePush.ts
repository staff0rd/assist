import { useState } from "react";
import { refineApiPaths } from "../../../../../../../github/issue/refine/refineApiPaths";
import type { RefineStoryDiff } from "../../../../../../../github/issue/refine/RefinePreview";
import { pushRequestBody } from "./pushRequestBody";
import type { RefinePushReview } from "./RefinePushReview";
import { type RefineWriteOptions, refineWrites } from "./refineWrites";

export function useRefinePush(options: RefineWriteOptions) {
	const { stories, request, epic } = options;
	const [review, setReview] = useState<RefinePushReview | null>(null);
	const writes = refineWrites(options, setReview);

	const openReview = async (index: number) => {
		const story = stories[index];
		const diff = await request<RefineStoryDiff>(
			story.number === 0 ? refineApiPaths.create : refineApiPaths.diff,
			pushRequestBody(story, epic, true),
		);
		if (diff) setReview({ ...diff, index });
	};

	const approve = async () => {
		if (!review) return;
		const story = stories[review.index];
		const write = story.number === 0 ? writes.create : writes.push;
		await write(review.index, story);
	};

	return { review, openReview, approve, cancel: () => setReview(null) };
}
