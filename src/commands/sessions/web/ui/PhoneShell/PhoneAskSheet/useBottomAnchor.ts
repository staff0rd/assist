import { type RefObject, useEffect } from "react";

type Anchor = { el: Element; scrollTop: number; clientHeight: number };

export function useBottomAnchor(
	ref: RefObject<HTMLElement | null>,
	enabled: boolean,
) {
	useEffect(() => {
		const wrapper = ref.current;
		if (!wrapper || !enabled || typeof ResizeObserver === "undefined") return;
		let anchor: Anchor | undefined;
		const record = (el: Element) => {
			anchor = { el, scrollTop: el.scrollTop, clientHeight: el.clientHeight };
		};
		// why: a resize clamps scrollTop and fires its scroll before the observer runs, so only same-size scrolls move the anchor
		const onScroll = (e: Event) => {
			const target = e.target;
			if (!(target instanceof Element)) return;
			if (anchor?.el === target && target.clientHeight !== anchor.clientHeight)
				return;
			record(target);
		};
		const observer = new ResizeObserver(() => {
			if (!anchor) return;
			const { el, scrollTop, clientHeight } = anchor;
			const delta = clientHeight - el.clientHeight;
			if (delta !== 0) el.scrollTop = scrollTop + delta;
			record(el);
		});
		observer.observe(wrapper);
		wrapper.addEventListener("scroll", onScroll, {
			capture: true,
			passive: true,
		});
		return () => {
			observer.disconnect();
			wrapper.removeEventListener("scroll", onScroll, { capture: true });
		};
	}, [ref, enabled]);
}
