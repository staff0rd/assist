import type { RateLimitLevel } from "../../../../../../../../../../../shared/rateLimitLevel";

const LEVEL_BAR_COLOR: Record<RateLimitLevel, "success" | "warning" | "error"> =
	{ ok: "success", warn: "warning", over: "error" };

export function levelBarColor(
	level: RateLimitLevel,
): "success" | "warning" | "error" {
	return LEVEL_BAR_COLOR[level];
}
