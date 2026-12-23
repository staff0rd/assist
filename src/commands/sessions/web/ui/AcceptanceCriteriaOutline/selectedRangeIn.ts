/** The document's selection when it has text and lies wholly inside `element`. */
export function selectedRangeIn(element: Element): Range | null {
	const selection = document.getSelection();
	if (!selection || selection.rangeCount === 0) return null;
	const range = selection.getRangeAt(0);
	if (!element.contains(range.commonAncestorContainer)) return null;
	return range.toString().trim() === "" ? null : range;
}
