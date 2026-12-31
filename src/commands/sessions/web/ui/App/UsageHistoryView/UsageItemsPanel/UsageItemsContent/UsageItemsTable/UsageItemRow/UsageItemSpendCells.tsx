import type { UsageItemRow } from "../../../../fetchUsageItems";
import { formatRecordedCost } from "../../formatRecordedCost";
import { formatRecordedTokens } from "./formatRecordedTokens";
import { UsageItemFigureCell } from "./UsageItemFigureCell";

export function UsageItemSpendCells({
	row,
	perPhase,
}: {
	row: UsageItemRow;
	perPhase: string | undefined;
}) {
	return (
		<>
			<UsageItemFigureCell
				total={formatRecordedCost(row.costUsd)}
				perPhase={perPhase}
			/>
			<UsageItemFigureCell total={formatRecordedTokens(row.tokensDown)} />
			<UsageItemFigureCell total={formatRecordedTokens(row.cacheWriteTokens)} />
			<UsageItemFigureCell total={formatRecordedTokens(row.cacheReadTokens)} />
			<UsageItemFigureCell total={formatRecordedTokens(row.tokensUp)} />
		</>
	);
}
