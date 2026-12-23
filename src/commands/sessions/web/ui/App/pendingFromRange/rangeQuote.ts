import { removedMarkSelector } from "../../removedMarkSelector";

/** The selected text. Across a diff's marks, removed words are left out so the
 * quote reads as the current text; a selection of only removed text keeps it. */
export function rangeQuote(range: Range): string {
	const selected = range.cloneContents();
	for (const removed of selected.querySelectorAll(removedMarkSelector))
		removed.remove();
	return (selected.textContent ?? "").trim() || range.toString().trim();
}
