import { fallsBelowBoundaryAt } from "./nextRateLimitStep";
import type { RateLimits } from "./RateLimits";
import {
	FIVE_HOUR_SECONDS,
	RATE_LIMIT_WARN_PCT,
	SEVEN_DAY_SECONDS,
} from "./rateLimitLevel";
import type { RateLimitWindow } from "./usageWindowKey";

const WINDOW_SECONDS: Record<RateLimitWindow, number> = {
	five_hour: FIVE_HOUR_SECONDS,
	seven_day: SEVEN_DAY_SECONDS,
};

// why: with no further usage, a window turns ok once its elapsed share catches up with its used % (or it resets, whichever is first)
export function windowResumesAt(
	limit: RateLimits[RateLimitWindow],
	window: RateLimitWindow,
): number | undefined {
	const pct = limit?.used_percentage;
	const resetsAt = limit?.resets_at;
	if (pct == null || resetsAt == null) return undefined;
	const ok = fallsBelowBoundaryAt(
		pct,
		RATE_LIMIT_WARN_PCT,
		resetsAt,
		WINDOW_SECONDS[window],
	);
	return Math.min(ok ?? resetsAt, resetsAt);
}
