import { useEffect, useState } from "react";
import type { PrPreview } from "../../../../../../../shared/SessionInfoBase";

/** Keeps the chosen tab selected while others open; follows it when it is
 * superseded in place, and falls back to the newest when it closes. */
export function useSelectedPreview(previews: PrPreview[]) {
	const [selectedId, setSelectedId] = useState(previews[0]?.requestId);
	const selected =
		previews.find((p) => p.requestId === selectedId) ??
		previews.find((p) => p.supersedes === selectedId) ??
		previews[0];
	const resolvedId = selected?.requestId;
	useEffect(() => {
		if (resolvedId !== undefined && resolvedId !== selectedId)
			setSelectedId(resolvedId);
	}, [resolvedId, selectedId]);
	return { selected, select: setSelectedId };
}
