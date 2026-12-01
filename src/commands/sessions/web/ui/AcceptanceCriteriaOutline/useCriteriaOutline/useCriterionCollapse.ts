import { useState } from "react";

export function useCriterionCollapse() {
	const [collapsed, setCollapsed] = useState<ReadonlySet<number>>(new Set());

	const setRowCollapsed = (index: number, value: boolean) =>
		setCollapsed((current) => {
			const next = new Set(current);
			if (value) next.add(index);
			else next.delete(index);
			return next;
		});

	return {
		collapsed,
		setRowCollapsed,
		onToggle: (index: number) => setRowCollapsed(index, !collapsed.has(index)),
	};
}
