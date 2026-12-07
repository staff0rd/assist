import type {
	HarnessRateLimits,
	RateLimits,
} from "../../../../../../shared/RateLimits";
import { harnessLimitGroups } from "../../App/AppShell/AppToolbar/RateLimitsIndicator/harnessLimitGroups";
import { rateLimitTooltipRows } from "../../App/AppShell/AppToolbar/RateLimitsIndicator/RateLimitTooltipList/rateLimitTooltipRows";

export function phoneRateLimitRows(
	rateLimits: RateLimits | null,
	harnessRateLimits: HarnessRateLimits,
) {
	return harnessLimitGroups(rateLimits, harnessRateLimits).flatMap((group) =>
		rateLimitTooltipRows(group.rateLimits).map((row) => ({
			...row,
			harness: group.harness,
		})),
	);
}
