import { docsDiffClasses } from "./renderDiffBlock";

const { removed, newPage } = docsDiffClasses;
const blocks = "h1,h2,h3,h4,h5,h6,p,li,tr,pre,figure,article";
const hiddenInResult = `.${removed},.${newPage}`;

function heldElement(content: Element) {
	const view = content.ownerDocument.defaultView;
	if (!view) return undefined;
	const root = content.ownerDocument.documentElement;
	const top = Number.parseFloat(view.getComputedStyle(root).scrollPaddingTop);
	const start = top || 0;
	const onScreen = (element: Element) => {
		const box = element.getBoundingClientRect();
		return box.bottom > start && box.top < view.innerHeight;
	};
	const kept = (element: Element) => !element.closest(hiddenInResult);
	const candidates = [...content.querySelectorAll(blocks)].filter(
		(element) => kept(element) && onScreen(element),
	);
	return (
		[...content.querySelectorAll(".assist-diff-focus")].find(
			(element) => kept(element) && onScreen(element),
		) ??
		candidates.find(
			(element) => element.getBoundingClientRect().top >= start,
		) ??
		candidates.at(-1)
	);
}

/** Changes the layout, then scrolls so the text being read has not moved. */
export function keepReadingPlace(content: Element, change: () => void): void {
	const held = heldElement(content);
	const before = held?.getBoundingClientRect().top;
	change();
	if (!held || before === undefined) return;
	const moved = held.getBoundingClientRect().top - before;
	if (moved) content.ownerDocument.defaultView?.scrollBy(0, moved);
}
