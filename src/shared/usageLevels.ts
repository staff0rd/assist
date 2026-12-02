import type { RateLimits } from "./RateLimits";
import {
	FIVE_HOUR_SECONDS,
	type RateLimitLevel,
	rateLimitLevel,
	SEVEN_DAY_SECONDS,
} from "./rateLimitLevel";
import type { RateLimitWindow } from "./usageWindowKey";

export type UsageLevels = Record<RateLimitWindow, RateLimitLevel>;

const WINDOW_SECONDS: Record<RateLimitWindow, number> = {
	five_hour: FIVE_HOUR_SECONDS,
	seven_day: SEVEN_DAY_SECONDS,
};

// why: a missing or already-reset reading counts as ok, so nothing waits on a reading only a run would produce
function windowLevel(
	limit: RateLimits[RateLimitWindow],
	windowSeconds: number,
	now: number,
): RateLimitLevel {
	const pct = limit?.used_percentage;
	const resetsAt = limit?.resets_at;
	if (pct == null || resetsAt == null || resetsAt <= now) return "ok";
	return rateLimitLevel(pct, resetsAt, windowSeconds, now);
}

export function usageLevels(
	rateLimits: RateLimits | undefined,
	now = Math.floor(Date.now() / 1000),
): UsageLevels {
	return {
		five_hour: windowLevel(
			rateLimits?.five_hour,
			WINDOW_SECONDS.five_hour,
			now,
		),
		seven_day: windowLevel(
			rateLimits?.seven_day,
			WINDOW_SECONDS.seven_day,
			now,
		),
	};
}
