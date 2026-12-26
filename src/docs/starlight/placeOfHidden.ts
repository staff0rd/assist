import { isRendered } from "./isRendered";

type Sibling = "nextElementSibling" | "previousElementSibling";

function renderedBeside(element: Element, side: Sibling): Element | null {
	let sibling = element[side];
	while (sibling && !isRendered(sibling)) sibling = sibling[side];
	return sibling;
}

/** The height on screen where a hidden element's text would have been. */
export function placeOfHidden(hidden: Element): number | undefined {
	let element: Element | null = hidden;
	while (element) {
		const next = renderedBeside(element, "nextElementSibling");
		if (next) return next.getBoundingClientRect().top;
		const previous = renderedBeside(element, "previousElementSibling");
		if (previous) return previous.getBoundingClientRect().bottom;
		element = element.parentElement;
	}
	return undefined;
}
