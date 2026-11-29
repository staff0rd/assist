type SegmentTokens = { segment: number; tokensUp: number; tokensDown: number };

export function foldDroppedTokens(
	segments: SegmentTokens[],
	reached: SegmentTokens,
): { tokensUp: number; tokensDown: number } {
	return segments
		.filter((s) => s.segment > reached.segment)
		.reduce(
			(total, s) => ({
				tokensUp: total.tokensUp + s.tokensUp,
				tokensDown: total.tokensDown + s.tokensDown,
			}),
			{ tokensUp: reached.tokensUp, tokensDown: reached.tokensDown },
		);
}
