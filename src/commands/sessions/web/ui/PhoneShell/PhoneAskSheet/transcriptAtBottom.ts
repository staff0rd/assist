import { hiddenBelow } from "./hiddenBelow";
import { distanceFromBottom } from "./readerScrollCollapses";

const AT_BOTTOM_PX = 2;
const scrolls = /auto|scroll/;

function scrollsY(el: Element): boolean {
	return scrolls.test(getComputedStyle(el).overflowY);
}

// why: once collapsed, a short transcript can fit the freed height and stop overflowing; its scroller still counts, at the bottom
function scrollerOf(target: EventTarget | null, root: Element) {
	let el = target instanceof Element ? target : null;
	let fits: Element | undefined;
	while (el && root.contains(el)) {
		if (hiddenBelow(el) !== undefined) return el;
		if (scrollsY(el)) {
			if (el.scrollHeight > el.clientHeight) return el;
			fits ??= el;
		}
		el = el.parentElement;
	}
	return fits;
}

// why: iOS rubber-banding pushes scrollTop past the end, which distanceFromBottom clamps to 0, so overscroll still counts
export function transcriptAtBottom(target: EventTarget | null, root: Element) {
	const scroller = scrollerOf(target, root);
	return scroller !== undefined && distanceFromBottom(scroller) <= AT_BOTTOM_PX;
}
