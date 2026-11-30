import type { Dispatch, SetStateAction } from "react";
import { refineApiPaths } from "../../../../../../../github/issue/refine/refineApiPaths";
import type {
	RefineCreateResult,
	RefinePreview,
	RefinePushResult,
} from "../../../../../../../github/issue/refine/RefinePreview";
import { markStoryCreated } from "./markStoryCreated";
import { markStoryPushed } from "./markStoryPushed";
import { pushRequestBody } from "./pushRequestBody";
import type { RefinePushReview } from "./RefinePushReview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineRequest } from "./useRefineRequest";

export type RefineWriteOptions = {
	stories: RefineStoryDraft[];
	setStories: Dispatch<SetStateAction<RefineStoryDraft[]>>;
	request: RefineRequest["request"];
	epic: RefinePreview["epic"];
	onCreated: (story: RefineStoryDraft) => void;
};

export function refineWrites(
	{ setStories, request, epic, onCreated }: RefineWriteOptions,
	setReview: (review: RefinePushReview | null) => void,
) {
	const create = async (_index: number, story: RefineStoryDraft) => {
		const result = await request<RefineCreateResult>(
			refineApiPaths.create,
			pushRequestBody(story, epic, false),
		);
		setReview(null);
		if (result?.status !== "created") return;
		setStories((prev) =>
			markStoryCreated(prev, story, result.number, result.body),
		);
		onCreated({ ...story, number: result.number });
	};

	const push = async (index: number, story: RefineStoryDraft) => {
		const result = await request<RefinePushResult>(
			refineApiPaths.push,
			pushRequestBody(story, epic, false),
		);
		if (result?.status === "changed") return setReview({ ...result, index });
		setReview(null);
		if (result)
			setStories((prev) => markStoryPushed(prev, index, story, result.body));
	};

	return { create, push };
}
