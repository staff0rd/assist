import Box from "@mui/material/Box";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { formatActiveTime } from "../../../../../../../../backlog/web/ui/components/formatActiveTime";
import type { UsageItemRow as UsageItemRowData } from "../../../fetchUsageItems";
import { formatRelativeTime } from "../../../../../formatRelativeTime";
import { contextColor } from "../../../../statusColors";
import { formatRecordedTokens } from "./UsageItemRow/formatRecordedTokens";
import { UsageItemFigureCell } from "./UsageItemRow/UsageItemFigureCell";
import { UsageItemNameCell } from "./UsageItemRow/UsageItemNameCell";
import { usageItemPerPhase } from "./UsageItemRow/usageItemPerPhase";
import { usageItemPhaseNote } from "./UsageItemRow/usageItemPhaseNote";
import { UsageItemStatusCell } from "./UsageItemRow/UsageItemStatusCell";

const numericSx = {
	whiteSpace: "nowrap",
	fontVariantNumeric: "tabular-nums",
} as const;

export function UsageItemRow({
	row,
	repoLabel,
}: {
	row: UsageItemRowData;
	repoLabel: string;
}) {
	const perPhase = usageItemPerPhase(row);
	return (
		<TableRow hover>
			<UsageItemNameCell
				id={row.id}
				name={row.name}
				type={row.type}
				repoLabel={repoLabel}
			/>
			<UsageItemStatusCell status={row.status} />
			<UsageItemFigureCell
				total={String(row.phaseCount || row.recordedPhases)}
				perPhase={usageItemPhaseNote(row)}
				partial
			/>
			<UsageItemFigureCell
				total={formatActiveTime(row.activeMs)}
				perPhase={perPhase.active}
			/>
			<UsageItemFigureCell total={formatRecordedTokens(row.tokensDown)} />
			<UsageItemFigureCell total={formatRecordedTokens(row.cacheWriteTokens)} />
			<UsageItemFigureCell total={formatRecordedTokens(row.cacheReadTokens)} />
			<UsageItemFigureCell total={formatRecordedTokens(row.tokensUp)} />
			<TableCell align="right" sx={numericSx}>
				<Box component="span" sx={{ color: contextColor(row.peakContextPct) }}>
					{Math.round(row.peakContextPct)}%
				</Box>
			</TableCell>
			<TableCell align="right" sx={numericSx}>
				{row.lastPhaseAt ? formatRelativeTime(row.lastPhaseAt) : "—"}
			</TableCell>
		</TableRow>
	);
}
