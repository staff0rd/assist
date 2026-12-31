import type { ItemUsageStats } from "../../../../../../../../../shared/db/itemUsageStats";
import { formatActiveTime } from "../../../../../../../../backlog/web/ui/components/formatActiveTime";
import { formatRecordedCost } from "../formatRecordedCost";

type UsageItemStatFigures = {
	items: string;
	itemsFoot: string;
	phases: string;
	active: string;
	activeFoot: string;
	cost: string;
	costFoot: string;
};

export function usageItemStatFigures(
	summary: ItemUsageStats,
): UsageItemStatFigures {
	const phases = Math.max(1, summary.medianPhases);
	const repos = summary.repoCount === 1 ? "repo" : "repos";
	const costItems = summary.costItemCount === 1 ? "item" : "items";
	const costScope = `over ${summary.costItemCount} ${costItems} with a cost`;
	return {
		items: String(summary.itemCount),
		itemsFoot: `across ${summary.repoCount} ${repos} · ${summary.doneCount} done`,
		phases: String(Math.round(summary.medianPhases * 10) / 10),
		active: formatActiveTime(summary.medianActiveMs),
		activeFoot: `${formatActiveTime(summary.medianActiveMs / phases)} per phase`,
		cost: formatRecordedCost(summary.medianCostUsd),
		costFoot:
			summary.medianCostUsd === null
				? costScope
				: `${formatRecordedCost(summary.medianCostUsd / phases)} per phase · ${costScope}`,
	};
}
