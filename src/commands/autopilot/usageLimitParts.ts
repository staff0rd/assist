import type { RateLimitLevel } from "../../shared/rateLimitLevel";
import {
	USAGE_WINDOW_LABELS,
	type UsageHoldLimit,
} from "../../shared/usageHold";

/** A run of label text; a window token carries its usage level so views can colour it. */
export type LabelPart = { text: string; level?: RateLimitLevel };

export const labelText = (parts: LabelPart[]): string =>
	parts.map((part) => part.text).join("");

/** `(<window> [harness] limit)`, e.g. `(7d limit)` or `(5h codex limit)`. */
export function usageLimitParts(limit: UsageHoldLimit): LabelPart[] {
	const windows = limit.windows.flatMap(({ window, level }, i) => [
		...(i ? [{ text: ", " }] : []),
		{ text: USAGE_WINDOW_LABELS[window], level },
	]);
	const harness = limit.harness ? `${limit.harness} ` : "";
	return [{ text: "(" }, ...windows, { text: ` ${harness}limit)` }];
}
