import type { RateLimits } from "./RateLimits";
import type { RateLimitLevel } from "./rateLimitLevel";
import { usageLevels } from "./usageLevels";
import { RATE_LIMIT_WINDOWS, type RateLimitWindow } from "./usageWindowKey";
import { windowResumesAt } from "./windowResumesAt";

type UsageHoldWindow = {
	window: RateLimitWindow;
	level: Exclude<RateLimitLevel, "ok">;
};

/** The windows holding autopilot back, and which non-Claude usage account they belong to. */
export type UsageHoldLimit = {
	windows: UsageHoldWindow[];
	harness?: string;
};

export type UsageHold = UsageHoldLimit & {
	/** When every blocking window is projected back to ok, or has reset. */
	resumesAt: string;
};

export const USAGE_WINDOW_LABELS: Record<RateLimitWindow, string> = {
	five_hour: "5h",
	seven_day: "7d",
};

export function usageHold(
	rateLimits: RateLimits | undefined,
	harness?: string,
	now = Math.floor(Date.now() / 1000),
): UsageHold | undefined {
	const levels = usageLevels(rateLimits, now);
	const windows: UsageHoldWindow[] = [];
	let resumesAt = now;
	for (const window of RATE_LIMIT_WINDOWS) {
		const level = levels[window];
		if (level === "ok") continue;
		windows.push({ window, level });
		const at = windowResumesAt(rateLimits?.[window], window);
		if (at != null) resumesAt = Math.max(resumesAt, at);
	}
	if (!windows.length) return undefined;
	return {
		windows,
		...(harness ? { harness } : {}),
		resumesAt: new Date(resumesAt * 1000).toISOString(),
	};
}
