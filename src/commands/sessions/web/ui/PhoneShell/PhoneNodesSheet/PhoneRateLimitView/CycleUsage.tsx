import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import type { RateLimitLevel } from "../../../../../../../shared/rateLimitLevel";
import { limitLevelColor } from "../../../App/UsageHistoryView/UsagePeaksPanel/UsagePeaksPager/UsagePeaksTable/UsagePeakRow/UsageBar/limitLevelColor";

const LEVEL_BAR_COLOR: Record<RateLimitLevel, "success" | "warning" | "error"> =
	{ ok: "success", warn: "warning", over: "error" };

const pctSx = {
	fontFamily: "fontFamilyMono",
	fontSize: 34,
	fontWeight: 500,
	lineHeight: 1,
} as const;

export function CycleUsage({
	pct,
	level,
}: {
	pct: number;
	level: RateLimitLevel;
}) {
	return (
		<Box sx={{ px: 1.75, pt: 2, pb: 1.75, display: "grid", gap: 1.25 }}>
			<Box sx={[pctSx, { color: limitLevelColor(level) }]}>
				{Math.round(pct)}%
				<Box
					component="small"
					sx={{ fontSize: 15, color: "text.secondary", ml: 0.75 }}
				>
					used
				</Box>
			</Box>
			<LinearProgress
				variant="determinate"
				value={Math.min(100, pct)}
				color={LEVEL_BAR_COLOR[level]}
				sx={{ height: 6, borderRadius: 1 }}
			/>
		</Box>
	);
}
