import type { AdvicePayload } from "../../../../../advise/AdvicePayload";

type PayloadZone = "preview" | "saved" | "overflow";

export type PayloadSegment = {
	text: string;
	zone: PayloadZone;
	marker?: "preview" | "limit";
	sectionIndex?: number;
};

function zoneAt(offset: number, previewChars: number, limit: number) {
	if (offset < previewChars) return "preview";
	return offset < limit ? "saved" : "overflow";
}

function markerAt(offset: number, previewChars: number, limit: number) {
	if (offset === 0) return undefined;
	if (offset === previewChars) return "preview";
	return offset === limit ? "limit" : undefined;
}

export function payloadSegments({
	markdown,
	limit,
	previewChars,
	sections,
}: AdvicePayload): PayloadSegment[] {
	const starts = new Map(
		sections
			.map(({ start }, index) => [start, index] as const)
			.filter(([start]) => start >= 0),
	);
	const cuts = [...new Set([0, ...starts.keys(), previewChars, limit])]
		.filter((offset) => offset < markdown.length)
		.sort((a, b) => a - b);
	return cuts.map((start, i) => ({
		text: markdown.slice(start, cuts[i + 1] ?? markdown.length),
		zone: zoneAt(start, previewChars, limit),
		marker: markerAt(start, previewChars, limit),
		sectionIndex: starts.get(start),
	}));
}
