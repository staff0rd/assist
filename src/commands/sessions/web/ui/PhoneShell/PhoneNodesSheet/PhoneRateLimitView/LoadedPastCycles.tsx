import Box from "@mui/material/Box";
import type { UsageWindowKey } from "../../../../../../../shared/usageWindowKey";
import { usagePeakWindow } from "../../../App/UsageHistoryView/usagePeakWindow";
import { useNowSeconds } from "../../../App/useNowSeconds";
import { PastCycleRow } from "./PastCycleRow";
import type { LoadedPastCycles as Loaded } from "./PastCycles";
import { pastCyclesErrorSx, pastCyclesNoteSx } from "./pastCyclesNoteSx";
import { ShowMoreRow } from "./ShowMoreRow";

type Props = {
	cycles: Loaded;
	windowKey: UsageWindowKey;
	label: string;
	onLoadMore: () => void;
};

export function LoadedPastCycles({
	cycles,
	windowKey,
	label,
	onLoadMore,
}: Props) {
	const now = useNowSeconds(30_000);
	const { seconds } = usagePeakWindow(windowKey);
	return (
		<>
			{cycles.rows.length === 0 && (
				<Box sx={pastCyclesNoteSx}>No past {label} cycles recorded yet.</Box>
			)}
			{cycles.rows.map((peak) => (
				<PastCycleRow
					key={`${peak.resetsAt}:${peak.segment}`}
					peak={peak}
					windowSeconds={seconds}
					now={now}
				/>
			))}
			{cycles.moreError && <Box sx={pastCyclesErrorSx}>{cycles.moreError}</Box>}
			{cycles.rows.length < cycles.total && (
				<ShowMoreRow loading={cycles.loadingMore} onClick={onLoadMore} />
			)}
		</>
	);
}
