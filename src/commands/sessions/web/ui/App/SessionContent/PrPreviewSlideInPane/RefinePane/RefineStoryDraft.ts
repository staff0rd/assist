import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineNarrative } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import type { RefineThreadEntry } from "./RefineThreadEntry";
import type { AcceptanceCriterion } from "../../../../splitAcceptanceCriteria";

export type RefineStoryDraft = {
	number: number;
	repo: string;
	title: string;
	narrative: RefineNarrative;
	criteria: AcceptanceCriterion[];
	verdicts: Record<string, RefineVerdict>;
	threads: Record<string, RefineThreadEntry[]>;
	appliedUpdates: string[];
	pushedSnapshot: string | null;
	everPushed: boolean;
	openedBody: string;
	storageKey: string;
};
