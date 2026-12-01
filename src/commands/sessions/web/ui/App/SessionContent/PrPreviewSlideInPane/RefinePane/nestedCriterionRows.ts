import { orderedItems } from "../../../../orderedItems";
import type { AcceptanceCriterion } from "../../../../splitAcceptanceCriteria";

export function nestedCriterionRows(text: string): AcceptanceCriterion[] {
	const [first, ...rest] = text.split("\n");
	const children = rest.some((line) => line.trim()) ? orderedItems(rest) : [];
	if (!children) return [{ text, depth: 0 }];
	return [
		{ text: first, depth: 0 },
		...children.map((child) => ({ ...child, depth: child.depth + 1 })),
	];
}
