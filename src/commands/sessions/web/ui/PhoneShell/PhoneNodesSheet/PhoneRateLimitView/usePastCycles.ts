import { useEffect, useState } from "react";
import type { UsagePeakRow } from "../../../../../../../shared/db/listUsagePeaks";
import type { UsageWindowKey } from "../../../../../../../shared/usageWindowKey";
import { fetchUsageHistory } from "../../../App/UsageHistoryView/useUsageHistoryPage/fetchUsageHistory";

const PAGE_SIZE = 30;

type PastCycles =
	| { kind: "loading" }
	| { kind: "error"; message: string }
	| { kind: "loaded"; rows: UsagePeakRow[]; total: number };

export function usePastCycles(windowKey: UsageWindowKey): PastCycles {
	const [state, setState] = useState<PastCycles>({ kind: "loading" });
	useEffect(() => {
		let cancelled = false;
		setState({ kind: "loading" });
		fetchUsageHistory(0, PAGE_SIZE, windowKey).then(
			({ rows, total }) => {
				if (!cancelled) setState({ kind: "loaded", rows, total });
			},
			(error: unknown) => {
				if (cancelled) return;
				const message = error instanceof Error ? error.message : String(error);
				setState({ kind: "error", message });
			},
		);
		return () => {
			cancelled = true;
		};
	}, [windowKey]);
	return state;
}
