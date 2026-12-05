import type { CriteriaEdit } from "../CriteriaEdit";
import { normaliseDepths } from "../../normaliseDepths";
import { rowOrigins } from "../rowOrigins";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import { subtreeEnd } from "../subtreeEnd";

export function insertCriterion(
	items: AcceptanceCriterion[],
	index: number,
	collapsed: ReadonlySet<number>,
	split: { head: string; tail: string },
): CriteriaEdit {
	const end = subtreeEnd(items, index);
	const isCollapsed = collapsed.has(index);
	const firstChild = !isCollapsed && end > index + 1;
	const depth = (items[index]?.depth ?? 0) + (firstChild ? 1 : 0);
	const at = isCollapsed ? end : index + 1;
	const kept = items.map((item, i) =>
		i === index ? { ...item, text: split.head } : item,
	);
	const origins: (number | null)[] = rowOrigins(items.length);
	return {
		items: normaliseDepths([
			...kept.slice(0, at),
			{ text: split.tail, depth },
			...kept.slice(at),
		]),
		index: at,
		origins: [...origins.slice(0, at), null, ...origins.slice(at)],
	};
}
