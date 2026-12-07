import { harnessLabel } from "../../../../../../shared/harnessAdapters/harnessLabel";
import type {
	HarnessRateLimits,
	RateLimits,
} from "../../../../../../shared/RateLimits";
import {
	formatRateLimitTimeLeft,
	rateLimitLevel,
} from "../../../../../../shared/rateLimitLevel";
import type { OpenRateLimit } from "./OpenRateLimit";
import { limitLevelColor } from "../../App/UsageHistoryView/UsagePeaksPanel/UsagePeaksPager/UsagePeaksTable/UsagePeakRow/UsageBar/limitLevelColor";
import { useNowSeconds } from "../../App/useNowSeconds";
import { phoneRateLimitRows } from "./phoneRateLimitRows";
import { PhoneValueGroup } from "./PhoneValueGroup";

type Props = {
	rateLimits: RateLimits | null;
	harnessRateLimits: HarnessRateLimits;
	onOpen: OpenRateLimit;
};

export function PhoneRateLimits({
	rateLimits,
	harnessRateLimits,
	onOpen,
}: Props) {
	const now = useNowSeconds(30_000);
	const rows = phoneRateLimitRows(rateLimits, harnessRateLimits).map((row) => ({
		key: `${row.harness}-${row.label}`,
		label: `${harnessLabel(row.harness)} · ${row.label}`,
		value:
			row.resetsAt != null
				? `${Math.round(row.pct)}% · ${formatRateLimitTimeLeft(row.resetsAt, now)}`
				: `${Math.round(row.pct)}%`,
		color: limitLevelColor(
			rateLimitLevel(row.pct, row.resetsAt, row.windowSeconds, now),
		),
		onClick: () => onOpen(row.harness, row.window),
	}));
	if (rows.length === 0) return null;
	return <PhoneValueGroup title="Rate limits" rows={rows} />;
}
