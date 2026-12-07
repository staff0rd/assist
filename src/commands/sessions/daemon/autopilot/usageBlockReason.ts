import {
	USAGE_WINDOW_LABELS,
	type UsageHold,
} from "../../../../shared/usageHold";

export function usageBlockReason(hold: UsageHold): string {
	const windows = hold.windows.map(
		({ window, level }) => `${USAGE_WINDOW_LABELS[window]} ${level}`,
	);
	return `usage ${windows.join(", ")}`;
}
