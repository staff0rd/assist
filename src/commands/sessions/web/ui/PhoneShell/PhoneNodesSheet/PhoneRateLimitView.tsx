import Box from "@mui/material/Box";
import { harnessLabel } from "../../../../../../shared/harnessAdapters/harnessLabel";
import type { HarnessKind } from "../../../../../../shared/harnesses";
import type { RateLimitWindow } from "../../../../../../shared/usageWindowKey";
import { nodeListSx } from "../../HomeNodeGate/nodeListSx";
import { PhoneCurrentCycle } from "./PhoneRateLimitView/PhoneCurrentCycle";
import { PhonePastCycles } from "./PhoneRateLimitView/PhonePastCycles";
import { phoneRateLimitRows } from "./phoneRateLimitRows";
import type { NodesSheetStatus } from "./PhoneNodeStatus";
import { PhoneSheetHeader } from "./PhoneSheetHeader";
import { phoneUpdateNoteSx } from "./phoneUpdateNoteSx";

type Props = {
	harness: HarnessKind;
	window: RateLimitWindow;
	status: NodesSheetStatus | undefined;
	onBack: () => void;
};

const WINDOW_LABEL: Record<RateLimitWindow, string> = {
	five_hour: "5h",
	seven_day: "7d",
};

export function PhoneRateLimitView({ harness, window, status, onBack }: Props) {
	const label = `${harnessLabel(harness)} · ${WINDOW_LABEL[window]}`;
	const pastLabel = `${harnessLabel(harness)} ${WINDOW_LABEL[window]}`;
	const row = status
		? phoneRateLimitRows(status.rateLimits, status.harnessRateLimits).find(
				(r) => r.harness === harness && r.window === window,
			)
		: undefined;
	return (
		<>
			<PhoneSheetHeader title={label} actionLabel="Back" onAction={onBack} />
			<Box sx={nodeListSx.label}>Current cycle</Box>
			{row ? (
				<PhoneCurrentCycle row={row} />
			) : (
				<Box sx={phoneUpdateNoteSx}>No current {label} reading.</Box>
			)}
			<Box sx={nodeListSx.label}>Past cycles</Box>
			<PhonePastCycles harness={harness} window={window} label={pastLabel} />
		</>
	);
}
