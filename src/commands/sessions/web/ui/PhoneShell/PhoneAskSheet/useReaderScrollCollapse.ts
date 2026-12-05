import { type RefObject, useEffect, useRef } from "react";
import {
	distanceFromBottom,
	READER_INPUT_MS,
	readerScrollCollapses,
} from "./readerScrollCollapses";
import { watchReaderInput } from "./watchReaderInput";

export function useReaderScrollCollapse(
	ref: RefObject<HTMLElement | null>,
	ask: { collapsible: boolean; collapsed: boolean; onCollapse: () => void },
) {
	const latest = useRef(ask);
	latest.current = ask;
	const changedAt = useRef(0);
	// why: the sheet's own resize scrolls the transcript, which must not read as the reader moving
	useEffect(() => {
		changedAt.current = Date.now();
	}, [ask.collapsed]);
	const { collapsible } = ask;
	useEffect(() => {
		const el = ref.current;
		if (!el || !collapsible) return;
		const lastFromBottom = new WeakMap<Element, number>();
		return watchReaderInput(el, (target, input) => {
			const fromBottom = distanceFromBottom(target);
			const last = lastFromBottom.get(target) ?? fromBottom;
			lastFromBottom.set(target, fromBottom);
			if (latest.current.collapsed) return;
			const now = Date.now();
			const collapses = readerScrollCollapses({
				fromBottom,
				lastFromBottom: last,
				byReader: input.touching || now - input.at < READER_INPUT_MS,
				sinceChange: now - changedAt.current,
			});
			if (collapses) latest.current.onCollapse();
		});
	}, [ref, collapsible]);
}
