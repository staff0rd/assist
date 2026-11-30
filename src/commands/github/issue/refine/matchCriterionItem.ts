import type { CriterionItem } from "./CriterionItem";
import { sameText } from "./sameText";

export function matchCriterionItem(
	items: CriterionItem[],
	used: Set<number>,
	text: string,
	index: number,
): number {
	if (items[index] && !used.has(index) && sameText(items[index].text, text))
		return index;
	return items.findIndex(
		(item, i) => !used.has(i) && sameText(item.text, text),
	);
}
