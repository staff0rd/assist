/** Spacing does not count as a change, as in the rest of the preview. */
export function criterionKey(text: string): string {
	return text.replace(/\s+/g, " ").trim();
}
