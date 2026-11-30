import type { BodyLine } from "./bodyLines";
import type { CriterionItem } from "./CriterionItem";

export function gapAfter(items: CriterionItem[], index: number): BodyLine[] {
	if (index < items.length - 1) return items[index].gap;
	return items.length > 1 ? items[0].gap : [];
}
