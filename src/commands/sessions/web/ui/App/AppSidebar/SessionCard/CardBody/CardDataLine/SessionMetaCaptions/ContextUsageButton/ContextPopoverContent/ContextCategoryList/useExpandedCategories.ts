import { useState } from "react";

export function useExpandedCategories() {
	const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
	const toggle = (key: string) =>
		setExpanded((current) => {
			const next = new Set(current);
			if (!next.delete(key)) next.add(key);
			return next;
		});
	return { expanded, toggle };
}
