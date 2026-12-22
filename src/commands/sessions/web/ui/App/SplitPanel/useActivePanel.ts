import { useRef } from "react";
import type { SplitPanelSource } from "./SplitPanelSource";

/** The first source with content takes the panel; while all are closed the
 * last one shown keeps it, so its slide-out keeps its own size. */
export function useActivePanel(
	sources: [SplitPanelSource, ...SplitPanelSource[]],
): SplitPanelSource {
	const last = useRef(0);
	const index = sources.findIndex(
		(s) => s.content !== null && s.content !== undefined,
	);
	if (index !== -1) last.current = index;
	return sources[index !== -1 ? index : last.current] ?? sources[0];
}
