import { useEffect, useRef, useState } from "react";
import type { PrPreview } from "../../../../../../../shared/SessionInfoBase";

/** Selects the newest preview that arrives after mount (new or superseding);
 * otherwise keeps the chosen tab, follows it when it is superseded in place,
 * and falls back to the newest when it closes. */
export function useSelectedPreview(previews: PrPreview[]) {
	const known = useRef<Set<string> | null>(null);
	known.current ??= new Set(previews.map((p) => p.requestId));
	const knownIds = known.current;
	const [selectedId, setSelectedId] = useState(previews[0]?.requestId);
	const selected =
		previews.find((p) => !knownIds.has(p.requestId)) ??
		previews.find((p) => p.requestId === selectedId) ??
		previews.find((p) => p.supersedes === selectedId) ??
		previews[0];
	const resolvedId = selected?.requestId;
	useEffect(() => {
		for (const p of previews) knownIds.add(p.requestId);
		if (resolvedId !== undefined && resolvedId !== selectedId)
			setSelectedId(resolvedId);
	}, [knownIds, previews, resolvedId, selectedId]);
	return { selected, select: setSelectedId };
}
