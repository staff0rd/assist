export function isHiddenElement(element: Element): boolean {
	if (
		element.hasAttribute("hidden") ||
		element.getAttribute("aria-hidden") === "true"
	)
		return true;
	const style = element.ownerDocument.defaultView?.getComputedStyle(element);
	return style?.display === "none" || style?.visibility === "hidden";
}
