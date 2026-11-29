import type { ResponseUsage } from "./recordPhaseTranscriptUsage";

type SegmentStart = { segment: number; createdAt: Date };

export type SegmentCredit = { tokensUp: number; tokensDown: number };

const inputTokens = (r: ResponseUsage): number =>
	r.inputTokens + (r.cacheCreationTokens ?? 0) + (r.cacheReadTokens ?? 0);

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
		const credit = credits.get(segment) ?? { tokensUp: 0, tokensDown: 0 };
		credit.tokensUp += r.outputTokens;
		credit.tokensDown += inputTokens(r);
		credits.set(segment, credit);
	}
	return credits;
}
