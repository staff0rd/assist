import type { CriterionSelection } from "../CriterionComment";

export function criterionSelection(
	field: HTMLTextAreaElement,
	number: string,
	clientX: number,
): CriterionSelection | null {
	const { selectionStart, selectionEnd, value } = field;
	const quote = value.slice(selectionStart, selectionEnd);
	if (quote.trim() === "") return null;
	const rect = field.getBoundingClientRect();
	const left = Math.min(Math.max(clientX, rect.left), rect.right);
	return {
		quote,
		numbers: [number],
		top: rect.bottom,
		left,
		clear: () =>
			field.setSelectionRange(field.selectionEnd, field.selectionEnd),
	};
}
