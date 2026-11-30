import type { Dispatch, SetStateAction } from "react";
import type { RefinePreview } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineEvent } from "../../../../../../../github/issue/refine/refineEventRequestSchema";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineRequest } from "./useRefineRequest";

export type RefinePaneState = {
	stories: RefineStoryDraft[];
	setStories: Dispatch<SetStateAction<RefineStoryDraft[]>>;
	current: number;
	setCurrent: (index: number) => void;
	savedOrder: string[];
	setSavedOrder: Dispatch<SetStateAction<string[]>>;
	epic: RefinePreview["epic"];
	request: RefineRequest["request"];
	send: (event: RefineEvent) => unknown;
};
