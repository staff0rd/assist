import type { RateLimits } from "../../../../../../../../../shared/RateLimits";
import {
	FIVE_HOUR_SECONDS,
	SEVEN_DAY_SECONDS,
} from "../../../../../../../../../shared/rateLimitLevel";
import type { RateLimitWindow } from "../../../../../../../../../shared/usageWindowKey";

type RateLimitTooltipRowData = {
	label: string;
	window: RateLimitWindow;
	pct: number;
	resetsAt: number | undefined;
	windowSeconds: number;
};

const WINDOWS: {
	label: string;
	window: RateLimitWindow;
	windowSeconds: number;
}[] = [
	{ label: "5h", window: "five_hour", windowSeconds: FIVE_HOUR_SECONDS },
	{ label: "7d", window: "seven_day", windowSeconds: SEVEN_DAY_SECONDS },
];

export function rateLimitTooltipRows(
	rateLimits: RateLimits,
): RateLimitTooltipRowData[] {
	return WINDOWS.flatMap((row) => {
		const usage = rateLimits[row.window];
		return usage?.used_percentage == null
			? []
			: [
					{
						...row,
						pct: usage.used_percentage,
						resetsAt: usage.resets_at,
					},
				];
	});
}
