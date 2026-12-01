import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import type { UsagePeakRow as UsagePeakRowData } from "../../../../../../../../../shared/db/listUsagePeaks";
import { rateLimitLevel } from "../../../../../../../../../shared/rateLimitLevel";
import { UsageBar } from "./UsagePeakRow/UsageBar";
import { usagePeakAvgContext } from "./UsagePeakRow/usagePeakAvgContext";
import { UsagePeakResetCell } from "./UsagePeakRow/UsagePeakResetCell";
import { UsagePeakResetChip } from "./UsagePeakRow/UsagePeakResetChip";
import { usagePeakTokenCells } from "./UsagePeakRow/usagePeakTokenCells";
import { usagePeakWindow } from "../../../usagePeakWindow";

const TOKEN_COLUMNS = ["input", "cacheWrite", "cacheRead", "output"] as const;

export function UsagePeakRow({
	peak,
	now,
}: {
	peak: UsagePeakRowData;
	now: number;
}) {
	const { label, seconds, striped } = usagePeakWindow(peak.window);
	const level = rateLimitLevel(
		peak.usedPercentage,
		peak.resetsAt,
		seconds,
		now,
	);
	const tokens = usagePeakTokenCells(peak);
	return (
		<TableRow
			sx={(theme) => ({
				backgroundColor: striped ? theme.tokens.color.stripe : undefined,
			})}
		>
			<TableCell>
				{label}
				{peak.resetDetected && <UsagePeakResetChip />}
			</TableCell>
			<TableCell sx={{ minWidth: 160 }}>
				<UsageBar percentage={peak.usedPercentage} level={level} />
			</TableCell>
			<TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
				{usagePeakAvgContext(peak)}
			</TableCell>
			<TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
				{peak.phaseCount ?? 0}
			</TableCell>
			{TOKEN_COLUMNS.map((column) => (
				<TableCell key={column} align="right" sx={{ whiteSpace: "nowrap" }}>
					{tokens[column]}
				</TableCell>
			))}
			<UsagePeakResetCell peak={peak} />
		</TableRow>
	);
}
