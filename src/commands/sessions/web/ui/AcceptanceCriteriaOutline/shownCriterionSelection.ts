import { rangeQuote } from "../App/pendingFromRange/rangeQuote";
import type { CriterionSelection } from "./CriterionComment";

/** What is selected in a criterion shown as text rather than in a field. */
export function shownCriterionSelection(
	shown: HTMLElement,
	number: string,
	clientX: number,
): CriterionSelection | null {
	const selection = document.getSelection();
	if (!selection || selection.rangeCount === 0) return null;
	const range = selection.getRangeAt(0);
	if (range.collapsed || !shown.contains(range.commonAncestorContainer))
		return null;
	const { quote } = rangeQuote(range);
	if (!quote) return null;
	const rect = shown.getBoundingClientRect();
	const left = Math.min(Math.max(clientX, rect.left), rect.right);
	return {
		quote,
		number,
		top: rect.bottom,
		left,
		clear: () => selection.removeAllRanges(),
	};
}
