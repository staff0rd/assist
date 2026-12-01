import type { UsagePeakRow } from "../../../../../../../../../../shared/db/listUsagePeaks";
import { formatTokens } from "../../../../../../../../../../shared/formatTokens";

type UsagePeakTokenCells = {
	input: string;
	cacheWrite: string;
	cacheRead: string;
	output: string;
};

const cached = (n: number | null): string =>
	n === null ? "—" : formatTokens(n);

export function usagePeakTokenCells(peak: UsagePeakRow): UsagePeakTokenCells {
	const uncredited =
		!peak.tokensUp &&
		!peak.tokensDown &&
		peak.cacheWriteTokens === null &&
		peak.cacheReadTokens === null;
	return {
		input: uncredited ? "—" : formatTokens(peak.tokensDown),
		cacheWrite: cached(peak.cacheWriteTokens),
		cacheRead: cached(peak.cacheReadTokens),
		output: uncredited ? "—" : formatTokens(peak.tokensUp),
	};
}
