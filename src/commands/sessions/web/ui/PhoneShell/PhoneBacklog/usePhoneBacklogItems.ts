import { useEffect, useState } from "react";
import type { BacklogFilter } from "../../../../../backlog/web/parseBacklogFilter";
import { backlogLoadHandlers } from "../../../../../backlog/web/ui/backlogLoadHandlers";
import { startBacklogPolling } from "../../../../../backlog/web/ui/startBacklogPolling";
import type { BacklogItemSummary } from "../../../../../backlog/web/ui/types";

export function usePhoneBacklogItems(
	cwd: string | undefined,
	filter: BacklogFilter,
) {
	const [items, setItems] = useState<BacklogItemSummary[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [loadedKey, setLoadedKey] = useState({ cwd, filter });

	if (cwd !== loadedKey.cwd || filter !== loadedKey.filter) {
		setLoadedKey({ cwd, filter });
		setItems([]);
		setLoading(true);
		setError(null);
	}

	useEffect(() => {
		if (!cwd) return;
		return startBacklogPolling(
			cwd,
			filter,
			backlogLoadHandlers({ setItems, setLoading, setError }),
		);
	}, [cwd, filter]);

	return { items, loading, error };
}
