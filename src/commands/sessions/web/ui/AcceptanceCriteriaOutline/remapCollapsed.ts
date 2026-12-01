import type { CriteriaEdit } from "./CriteriaEdit";
import { criterionAncestors } from "./criterionAncestors";
import { subtreeEnd } from "./subtreeEnd";

export function remapCollapsed(
	collapsed: ReadonlySet<number>,
	{ items, index, origins }: CriteriaEdit,
): ReadonlySet<number> {
	const next = new Set<number>();
	origins.forEach((origin, i) => {
		if (origin === null || !collapsed.has(origin)) return;
		if (subtreeEnd(items, i) > i + 1) next.add(i);
	});
	for (const ancestor of criterionAncestors(items, index))
		next.delete(ancestor);
	return next;
}
