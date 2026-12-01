type HighlightSegment = { text: string; match: boolean };

export function highlightSegments(
	text: string,
	pattern: RegExp | undefined,
): HighlightSegment[] {
	if (!pattern) return [{ text, match: false }];
	const segments: HighlightSegment[] = [];
	let last = 0;
	for (const found of text.matchAll(pattern)) {
		if (!found[0]) continue;
		if (found.index > last)
			segments.push({ text: text.slice(last, found.index), match: false });
		segments.push({ text: found[0], match: true });
		last = found.index + found[0].length;
	}
	if (last < text.length)
		segments.push({ text: text.slice(last), match: false });
	return segments;
}
