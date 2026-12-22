import { useMemo, useRef } from "react";
import type { DiffPanelMode } from "../toggleDiffPanel";
import { useLayoutFlip } from "./useLayoutFlip";
import { useStackedSplit } from "./useStackedSplit";

export function useSplitLayout(
	mode: DiffPanelMode,
	onToggleMode: () => void,
	hasContent: boolean,
) {
	const containerRef = useRef<HTMLDivElement>(null);
	const stacked = useStackedSplit(containerRef);
	const flipping = useLayoutFlip(stacked);
	const full = mode === "full" && hasContent;
	const width = useMemo(
		() => ({ mode, full, stacked, flipping, onToggleMode }),
		[mode, full, stacked, flipping, onToggleMode],
	);
	return { containerRef, width };
}
