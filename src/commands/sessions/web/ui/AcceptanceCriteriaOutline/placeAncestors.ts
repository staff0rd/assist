import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import { criterionAncestors } from "./criterionAncestors";

/** The rows that something shown ahead of row `at` would sit under. */
export function placeAncestors(
	rows: AcceptanceCriterion[],
	{ at, depth }: { at: number; depth: number },
): number[] {
	return criterionAncestors([...rows.slice(0, at), { text: "", depth }], at);
}
