import {
	type Dispatch,
	type RefObject,
	type SetStateAction,
	useCallback,
} from "react";
import type { UsageWindowKey } from "../../../../../../../shared/usageWindowKey";
import { fetchUsageHistory } from "../../../App/UsageHistoryView/useUsageHistoryPage/fetchUsageHistory";
import {
	errorMessage,
	type LoadedPastCycles,
	PAST_CYCLES_PAGE_SIZE,
	type PastCycles,
} from "./PastCycles";

export function useLoadMorePastCycles(
	state: PastCycles,
	setState: Dispatch<SetStateAction<PastCycles>>,
	generation: RefObject<number>,
	windowKey: UsageWindowKey,
) {
	return useCallback(() => {
		if (state.kind !== "loaded" || state.loadingMore) return;
		const current = generation.current;
		const page = state.page + 1;
		setState({ ...state, loadingMore: true, moreError: undefined });
		const update = (next: (prev: LoadedPastCycles) => LoadedPastCycles) =>
			setState((prev) =>
				generation.current === current && prev.kind === "loaded"
					? next(prev)
					: prev,
			);
		fetchUsageHistory(page, PAST_CYCLES_PAGE_SIZE, windowKey).then(
			({ rows, total }) =>
				update((prev) => ({
					...prev,
					rows: [...prev.rows, ...rows],
					total,
					page,
					loadingMore: false,
				})),
			(error: unknown) =>
				update((prev) => ({
					...prev,
					loadingMore: false,
					moreError: errorMessage(error),
				})),
		);
	}, [state, setState, generation, windowKey]);
}
