import { useCallback, useState } from "react";

export function useAskCollapse(requestId: string | undefined) {
	const [collapsedId, setCollapsedId] = useState<string>();
	const collapsed = requestId !== undefined && collapsedId === requestId;
	const collapse = useCallback(() => setCollapsedId(requestId), [requestId]);
	const expand = useCallback(() => setCollapsedId(undefined), []);
	return { collapsed, collapse, expand };
}
