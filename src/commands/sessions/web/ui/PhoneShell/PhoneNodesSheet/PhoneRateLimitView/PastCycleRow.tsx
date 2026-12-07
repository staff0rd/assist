import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import type { UsagePeakRow } from "../../../../../../../shared/db/listUsagePeaks";
import { rateLimitLevel } from "../../../../../../../shared/rateLimitLevel";
import { levelBarColor } from "../../../App/UsageHistoryView/UsagePeaksPanel/UsagePeaksPager/UsagePeaksTable/UsagePeakRow/UsageBar/levelBarColor";
import { limitLevelColor } from "../../../App/UsageHistoryView/UsagePeaksPanel/UsagePeaksPager/UsagePeaksTable/UsagePeakRow/UsageBar/limitLevelColor";
import { UsagePeakResetChip } from "../../../App/UsageHistoryView/UsagePeaksPanel/UsagePeaksPager/UsagePeaksTable/UsagePeakRow/UsagePeakResetChip";
import { formatResetTime } from "./formatResetTime";
import { pastCycleMeta } from "./pastCycleMeta";

const rowSx = { px: 1.75, py: 1.25, display: "grid", gap: 0.75 } as const;
const topSx = { display: "flex", alignItems: "center", gap: 1 } as const;
const whenSx = { flex: 1, minWidth: 0, fontSize: 15 } as const;
const metaSx = {
	fontFamily: "fontFamilyMono",
	fontSize: 12.5,
	color: "text.secondary",
} as const;

type Props = { peak: UsagePeakRow; windowSeconds: number; now: number };

export function PastCycleRow({ peak, windowSeconds, now }: Props) {
	const level = rateLimitLevel(
		peak.usedPercentage,
		peak.resetsAt,
		windowSeconds,
		now,
	);
	return (
		<Box sx={rowSx} data-testid="phone-past-cycle">
			<Box sx={topSx}>
				<Box component="span" sx={whenSx}>
					{formatResetTime(peak.resetsAt)}
				</Box>
				{peak.resetDetected && <UsagePeakResetChip />}
				<Box
					component="span"
					sx={{
						fontFamily: "fontFamilyMono",
						fontSize: 14,
						color: limitLevelColor(level),
					}}
				>
					{Math.round(peak.usedPercentage)}%
				</Box>
			</Box>
			<LinearProgress
				variant="determinate"
				value={Math.min(100, peak.usedPercentage)}
				color={levelBarColor(level)}
				sx={{ height: 6, borderRadius: 1 }}
			/>
			<Box sx={metaSx}>{pastCycleMeta(peak)}</Box>
		</Box>
	);
}
