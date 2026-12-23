import { useState } from "react";
import type { CriteriaEdit } from "../CriteriaEdit";
import { remapCollapsed } from "../remapCollapsed";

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
		remap: (edit: CriteriaEdit) =>
			setCollapsed((current) => remapCollapsed(current, edit)),
		collapseAll: (parents: number[]) => setCollapsed(new Set(parents)),
		expandRows: (rows: number[]) =>
			setCollapsed(
				(current) => new Set([...current].filter((i) => !rows.includes(i))),
			),
		expandAll: () => setCollapsed(new Set()),
		onToggle: (index: number) => setRowCollapsed(index, !collapsed.has(index)),
	};
}
