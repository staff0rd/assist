import { acceptanceSectionSlice } from "./acceptanceSectionSlice";
import { orderedItems } from "./orderedItems";

export type AcceptanceCriterion = { text: string; depth: number };

type AcceptanceCriteriaSection = {
	before: string[];
	items: AcceptanceCriterion[];
	after: string[];
};

export function splitAcceptanceCriteria(
	body: string,
): AcceptanceCriteriaSection | null {
	const slice = acceptanceSectionSlice(body);
	if (!slice) return null;
	const items = orderedItems(slice.lines);
	if (!items) return null;
	return { before: slice.before, items, after: slice.after };
}
