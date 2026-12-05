import { hiddenBelow } from "./hiddenBelow";
import { distanceFromBottom } from "./readerScrollCollapses";

const AT_BOTTOM_PX = 2;
const scrolls = /auto|scroll/;

function isScroller(el: Element): boolean {
	if (hiddenBelow(el) !== undefined) return true;
	return (
		el.scrollHeight > el.clientHeight &&
		scrolls.test(getComputedStyle(el).overflowY)
	);
}

function scrollerOf(target: EventTarget | null, root: Element) {
	let el = target instanceof Element ? target : null;
	while (el && root.contains(el)) {
		if (isScroller(el)) return el;
		el = el.parentElement;
	}
	return undefined;
}

// why: iOS rubber-banding pushes scrollTop past the end, which distanceFromBottom clamps to 0, so overscroll still counts
export function transcriptAtBottom(target: EventTarget | null, root: Element) {
	const scroller = scrollerOf(target, root);
	return scroller !== undefined && distanceFromBottom(scroller) <= AT_BOTTOM_PX;
}
