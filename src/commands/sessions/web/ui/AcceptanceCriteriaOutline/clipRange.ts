/** The part of `range` inside `element`, collapsed when they do not overlap. */
export function clipRange(range: Range, element: Element): Range {
	const clip = document.createRange();
	clip.selectNodeContents(element);
	if (range.compareBoundaryPoints(Range.START_TO_START, clip) > 0)
		clip.setStart(range.startContainer, range.startOffset);
	if (range.compareBoundaryPoints(Range.END_TO_END, clip) < 0)
		clip.setEnd(range.endContainer, range.endOffset);
	return clip;
}
