type SegmentTokens = {
	segment: number;
	tokensUp: number;
	tokensDown: number;
	cacheWriteTokens: number | null;
	cacheReadTokens: number | null;
};

type FoldedTokens = Omit<SegmentTokens, "segment">;

const addCache = (a: number | null, b: number | null): number | null =>
	a === null && b === null ? null : (a ?? 0) + (b ?? 0);

export function foldDroppedTokens(
	segments: SegmentTokens[],
	reached: SegmentTokens,
): FoldedTokens {
	return segments
		.filter((s) => s.segment > reached.segment)
		.reduce<FoldedTokens>(
			(total, s) => ({
				tokensUp: total.tokensUp + s.tokensUp,
				tokensDown: total.tokensDown + s.tokensDown,
				cacheWriteTokens: addCache(total.cacheWriteTokens, s.cacheWriteTokens),
				cacheReadTokens: addCache(total.cacheReadTokens, s.cacheReadTokens),
			}),
			{
				tokensUp: reached.tokensUp,
				tokensDown: reached.tokensDown,
				cacheWriteTokens: reached.cacheWriteTokens,
				cacheReadTokens: reached.cacheReadTokens,
			},
		);
}
