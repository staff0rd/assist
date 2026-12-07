import type { UsagePeakRow } from "../../../../../../../shared/db/listUsagePeaks";
import { usagePeakAvgContext } from "../../../App/UsageHistoryView/UsagePeaksPanel/UsagePeaksPager/UsagePeaksTable/UsagePeakRow/usagePeakAvgContext";
import { usagePeakTokenCells } from "../../../App/UsageHistoryView/UsagePeaksPanel/UsagePeaksPager/UsagePeaksTable/UsagePeakRow/usagePeakTokenCells";

export function pastCycleMeta(peak: UsagePeakRow): string {
	const { input, output } = usagePeakTokenCells(peak);
	return [
		`avg ctx ${usagePeakAvgContext(peak)}`,
		`${peak.phaseCount ?? 0} phases`,
		`${input} in`,
		`${output} out`,
	].join(" · ");
}
