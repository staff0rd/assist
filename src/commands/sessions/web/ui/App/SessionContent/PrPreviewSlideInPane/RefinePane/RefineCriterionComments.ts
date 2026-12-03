import type { CriterionComment } from "../../../../AcceptanceCriteriaOutline/CriterionComment";

export type RefineCriterionComments = {
	onComment: (comment: CriterionComment) => void;
	unavailable: string | undefined;
};
