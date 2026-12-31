import { formatActiveTime } from "../../../../../../../../../backlog/web/ui/components/formatActiveTime";
import { formatRecordedCost } from "../../formatRecordedCost";
import type { UsageItemRow } from "../../../../fetchUsageItems";

export function usageItemPerPhase(row: UsageItemRow): {
	active: string;
	cost: string | undefined;
} {
	const phases = Math.max(1, row.recordedPhases);
	return {
		active: `${formatActiveTime(row.activeMs / phases)} / phase`,
		cost:
			row.costUsd === null
				? undefined
				: `${formatRecordedCost(row.costUsd / phases)} / phase`,
	};
}
