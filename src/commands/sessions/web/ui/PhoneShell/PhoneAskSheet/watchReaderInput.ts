const passive = { passive: true } as const;
const capture = { capture: true, passive: true } as const;

type ReaderInput = { touching: boolean; at: number };

export function watchReaderInput(
	el: HTMLElement,
	onScroll: (target: Element, input: ReaderInput) => void,
): () => void {
	const input: ReaderInput = { touching: false, at: Number.NEGATIVE_INFINITY };
	const onTouchStart = () => {
		input.touching = true;
	};
	const onInputEnd = () => {
		input.touching = false;
		input.at = Date.now();
	};
	const onAnyScroll = (e: Event) => {
		if (e.target instanceof Element) onScroll(e.target, input);
	};
	el.addEventListener("touchstart", onTouchStart, passive);
	el.addEventListener("touchend", onInputEnd, passive);
	el.addEventListener("touchcancel", onInputEnd, passive);
	el.addEventListener("wheel", onInputEnd, passive);
	el.addEventListener("scroll", onAnyScroll, capture);
	return () => {
		el.removeEventListener("touchstart", onTouchStart);
		el.removeEventListener("touchend", onInputEnd);
		el.removeEventListener("touchcancel", onInputEnd);
		el.removeEventListener("wheel", onInputEnd);
		el.removeEventListener("scroll", onAnyScroll, capture);
	};
}
