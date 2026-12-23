import type { CriterionLink } from "../diffCriteria/CriterionLink";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";

export type CriteriaEdit = {
	items: AcceptanceCriterion[];
	index: number;
	origins: (number | null)[];
	/** The old criterion each row came from, when the edit decides it. */
	links?: CriterionLink[];
};
