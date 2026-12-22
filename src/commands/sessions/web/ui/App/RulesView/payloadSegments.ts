import type { AdvicePayload } from "../../../../../advise/AdvicePayload";

export type PayloadSegment = {
	text: string;
	loaded: boolean;
	cut: boolean;
	sectionIndex?: number;
};

export function payloadSegments({
	markdown,
	omitted = 0,
	sections,
}: AdvicePayload): PayloadSegment[] {
	const loadedEnd = markdown.length - omitted;
	const starts = new Map(
		sections
			.map(({ start }, index) => [start, index] as const)
			.filter(([start]) => start >= 0),
	);
	const cuts = [...new Set([0, ...starts.keys(), loadedEnd])]
		.filter((offset) => offset < markdown.length)
		.sort((a, b) => a - b);
	return cuts.map((start, i) => ({
		text: markdown.slice(start, cuts[i + 1] ?? markdown.length),
		loaded: start < loadedEnd,
		cut: start === loadedEnd,
		sectionIndex: starts.get(start),
	}));
}
