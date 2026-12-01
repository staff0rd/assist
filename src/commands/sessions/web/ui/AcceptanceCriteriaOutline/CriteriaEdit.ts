import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";

export type CriteriaEdit = {
	items: AcceptanceCriterion[];
	index: number;
	origins: (number | null)[];
};
