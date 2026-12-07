import { useEffect, useRef, useState } from "react";
import type { UsageWindowKey } from "../../../../../../../shared/usageWindowKey";
import { fetchUsageHistory } from "../../../App/UsageHistoryView/useUsageHistoryPage/fetchUsageHistory";
import {
	errorMessage,
	PAST_CYCLES_PAGE_SIZE,
	type PastCycles,
} from "./PastCycles";
import { useLoadMorePastCycles } from "./useLoadMorePastCycles";

export function usePastCycles(windowKey: UsageWindowKey) {
	const [state, setState] = useState<PastCycles>({ kind: "loading" });
	const generation = useRef(0);
	useEffect(() => {
		const current = ++generation.current;
		setState({ kind: "loading" });
		fetchUsageHistory(0, PAST_CYCLES_PAGE_SIZE, windowKey).then(
			({ rows, total }) => {
				if (generation.current !== current) return;
				setState({ kind: "loaded", rows, total, page: 0, loadingMore: false });
			},
			(error: unknown) => {
				if (generation.current !== current) return;
				setState({ kind: "error", message: errorMessage(error) });
			},
		);
	}, [windowKey]);
	const loadMore = useLoadMorePastCycles(
		state,
		setState,
		generation,
		windowKey,
	);
	return { cycles: state, loadMore };
}
