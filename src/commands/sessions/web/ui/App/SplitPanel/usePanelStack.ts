import { useRef } from "react";
import {
	forgetPanel,
	markBuried,
	stampPanel,
	usePanelStackVersion,
} from "./raisePanel";
import type { SplitPanelSource } from "./SplitPanelSource";

function isOpen(source: SplitPanelSource) {
	return source.content !== null && source.content !== undefined;
}

/** The newest open source takes the panel and the rest wait underneath; while
 * all are closed the last one shown keeps it, so its slide-out keeps its own size. */
export function usePanelStack(sources: SplitPanelSource[]) {
	usePanelStackVersion();
	const lastKey = useRef<string | null>(null);
	const open = sources.filter(isOpen);
	for (const source of sources) if (!isOpen(source)) forgetPanel(source.key);
	let top: SplitPanelSource | null = null;
	let topSeq = -1;
	for (const source of open) {
		const seq = stampPanel(source.key, source.openKey ?? "");
		if (seq > topSeq) {
			top = source;
			topSeq = seq;
		}
	}
	for (const source of open) markBuried(source.key, source !== top);
	if (top) lastKey.current = top.key;
	const active =
		top ?? sources.find((s) => s.key === lastKey.current) ?? sources[0];
	return { active, open, top };
}
