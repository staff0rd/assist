import { skipsSelection } from "../../../App/textWalker";

export function selectionWithin(content: HTMLElement | null): Range | null {
	const selection = document.getSelection();
	if (!content || !selection || selection.rangeCount === 0) return null;
	const range = selection.getRangeAt(0);
	if (range.collapsed || !content.contains(range.commonAncestorContainer))
		return null;
	if (skipsSelection(range.commonAncestorContainer)) return null;
	return range.cloneRange();
}
