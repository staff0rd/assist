import { formatActiveTime } from "../../../../../../../../../backlog/web/ui/components/formatActiveTime";
import type { UsageItemRow } from "../../../../fetchUsageItems";

export function usageItemPerPhase(row: UsageItemRow): {
	active: string;
} {
	const phases = Math.max(1, row.recordedPhases);
	return {
		active: `${formatActiveTime(row.activeMs / phases)} / phase`,
	};
}
