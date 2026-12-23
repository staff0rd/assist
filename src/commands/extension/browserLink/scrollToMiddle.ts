export function scrollToMiddle(element: Element): void {
	element.scrollIntoView?.({
		block: "center",
		inline: "center",
		// why: a smooth-scrolling page would still be moving when the mouse is aimed
		behavior: "instant",
	});
}
