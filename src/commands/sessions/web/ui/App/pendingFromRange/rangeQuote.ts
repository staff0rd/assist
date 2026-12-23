import { removedMarkSelector } from "../../removedMarkSelector";

function isInsideRemoved({ commonAncestorContainer: node }: Range): boolean {
	const element = node instanceof Element ? node : node.parentElement;
	return Boolean(element?.closest(removedMarkSelector));
}

/** The selected text. Across a diff's marks, removed words are left out so the
 * quote reads as the current text; a selection of only removed text keeps it. */
export function rangeQuote(range: Range): { quote: string; removed: boolean } {
	const selected = range.cloneContents();
	for (const left of selected.querySelectorAll(
		`[data-preview-skip], ${removedMarkSelector}`,
	))
		left.remove();
	const kept = (selected.textContent ?? "").trim();
	return {
		quote: kept || range.toString().trim(),
		removed: kept === "" || isInsideRemoved(range),
	};
}
