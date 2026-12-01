import type { ResponseUsage } from "./recordPhaseTranscriptUsage";

type SegmentStart = { segment: number; createdAt: Date };

export type SegmentCredit = {
	tokensUp: number;
	tokensDown: number;
	cacheWriteTokens: number;
	cacheReadTokens: number;
};

function segmentFor(segments: SegmentStart[], timestampMs?: number): number {
	if (timestampMs === undefined) return segments[segments.length - 1].segment;
	const started = segments.filter((s) => s.createdAt.getTime() <= timestampMs);
	return (started.at(-1) ?? segments[0]).segment;
}

export function windowSegmentCredits(
	segments: SegmentStart[],
	responses: ResponseUsage[],
): Map<number, SegmentCredit> {
	const credits = new Map<number, SegmentCredit>();
	for (const r of responses) {
		const segment = segmentFor(segments, r.timestampMs);
		const credit = credits.get(segment) ?? {
			tokensUp: 0,
			tokensDown: 0,
			cacheWriteTokens: 0,
			cacheReadTokens: 0,
		};
		credit.tokensUp += r.outputTokens;
		credit.tokensDown += r.inputTokens;
		credit.cacheWriteTokens += r.cacheCreationTokens ?? 0;
		credit.cacheReadTokens += r.cacheReadTokens ?? 0;
		credits.set(segment, credit);
	}
	return credits;
}
