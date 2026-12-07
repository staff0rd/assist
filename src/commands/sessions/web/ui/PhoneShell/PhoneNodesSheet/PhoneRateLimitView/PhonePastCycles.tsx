import Box from "@mui/material/Box";
import type { HarnessKind } from "../../../../../../../shared/harnesses";
import {
	type RateLimitWindow,
	usageWindowKey,
} from "../../../../../../../shared/usageWindowKey";
import { nodeListSx } from "../../../HomeNodeGate/nodeListSx";
import { LoadedPastCycles } from "./LoadedPastCycles";
import { pastCyclesErrorSx, pastCyclesNoteSx } from "./pastCyclesNoteSx";
import { usePastCycles } from "./usePastCycles";

type Props = { harness: HarnessKind; window: RateLimitWindow; label: string };

export function PhonePastCycles({ harness, window, label }: Props) {
	const key = usageWindowKey(harness, window);
	const { cycles, loadMore } = usePastCycles(key);
	return (
		<Box sx={nodeListSx.group} data-testid="phone-past-cycles">
			{cycles.kind === "loading" && <Box sx={pastCyclesNoteSx}>Loading…</Box>}
			{cycles.kind === "error" && (
				<Box sx={pastCyclesErrorSx}>{cycles.message}</Box>
			)}
			{cycles.kind === "loaded" && (
				<LoadedPastCycles
					cycles={cycles}
					windowKey={key}
					label={label}
					onLoadMore={loadMore}
				/>
			)}
		</Box>
	);
}
