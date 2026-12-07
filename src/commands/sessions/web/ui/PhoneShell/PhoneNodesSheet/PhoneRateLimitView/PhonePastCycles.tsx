import Box from "@mui/material/Box";
import type { HarnessKind } from "../../../../../../../shared/harnesses";
import {
	type RateLimitWindow,
	usageWindowKey,
} from "../../../../../../../shared/usageWindowKey";
import { usagePeakWindow } from "../../../App/UsageHistoryView/usagePeakWindow";
import { useNowSeconds } from "../../../App/useNowSeconds";
import { nodeListSx } from "../../../HomeNodeGate/nodeListSx";
import { PastCycleRow } from "./PastCycleRow";
import { usePastCycles } from "./usePastCycles";

const noteSx = {
	px: 1.75,
	py: 2.25,
	textAlign: "center",
	color: "text.secondary",
	fontSize: 14,
} as const;

type Props = { harness: HarnessKind; window: RateLimitWindow; label: string };

export function PhonePastCycles({ harness, window, label }: Props) {
	const key = usageWindowKey(harness, window);
	const cycles = usePastCycles(key);
	const now = useNowSeconds(30_000);
	const { seconds } = usagePeakWindow(key);
	return (
		<Box sx={nodeListSx.group} data-testid="phone-past-cycles">
			{cycles.kind === "loading" && <Box sx={noteSx}>Loading…</Box>}
			{cycles.kind === "error" && (
				<Box sx={[noteSx, { color: "error.main" }]}>{cycles.message}</Box>
			)}
			{cycles.kind === "loaded" && cycles.rows.length === 0 && (
				<Box sx={noteSx}>No past {label} cycles recorded yet.</Box>
			)}
			{cycles.kind === "loaded" &&
				cycles.rows.map((peak) => (
					<PastCycleRow
						key={`${peak.resetsAt}:${peak.segment}`}
						peak={peak}
						windowSeconds={seconds}
						now={now}
					/>
				))}
		</Box>
	);
}
