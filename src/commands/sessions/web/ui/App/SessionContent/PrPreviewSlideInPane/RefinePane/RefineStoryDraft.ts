import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineNarrative } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import type { RefineFlag } from "../../../../../../../github/issue/refine/refineFlagSchema";
import type { RefineAppliedFix } from "./RefineAppliedFix";
import type { RefineThreadEntry } from "./RefineThreadEntry";
import type { AcceptanceCriterion } from "../../../../splitAcceptanceCriteria";

type RefineStoryRemoval = "to-close" | "closed";

export type RefineStoryDraft = {
	id: string;
	number: number;
	repo: string;
	title: string;
	narrative: RefineNarrative;
	criteria: AcceptanceCriterion[];
	verdicts: Record<string, RefineVerdict>;
	threads: Record<string, RefineThreadEntry[]>;
	flags: Record<string, RefineFlag>;
	fixes: RefineAppliedFix[];
	appliedUpdates: string[];
	githubSnapshot: string | null;
	everPushed: boolean;
	pushedHere: boolean;
	openedBody: string;
	storageKey: string;
	removal: RefineStoryRemoval | null;
};
