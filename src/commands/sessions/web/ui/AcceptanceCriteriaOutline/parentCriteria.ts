import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import { subtreeEnd } from "./subtreeEnd";

export function parentCriteria(items: AcceptanceCriterion[]): number[] {
	return items.flatMap((_, i) => (subtreeEnd(items, i) > i + 1 ? [i] : []));
}
