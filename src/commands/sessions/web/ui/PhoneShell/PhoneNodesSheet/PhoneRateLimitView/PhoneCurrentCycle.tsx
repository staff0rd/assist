import Box from "@mui/material/Box";
import {
	formatRateLimitTimeLeft,
	rateLimitLevel,
} from "../../../../../../../shared/rateLimitLevel";
import { useNowSeconds } from "../../../App/useNowSeconds";
import { nodeListSx } from "../../../HomeNodeGate/nodeListSx";
import { CycleUsage } from "./CycleUsage";
import { formatResetTime } from "./formatResetTime";
import { formatWindowLength } from "./formatWindowLength";
import { KeyValue } from "./KeyValue";

type Row = { pct: number; resetsAt: number | undefined; windowSeconds: number };

export function PhoneCurrentCycle({ row }: { row: Row }) {
	const now = useNowSeconds(30_000);
	const level = rateLimitLevel(row.pct, row.resetsAt, row.windowSeconds, now);
	return (
		<Box sx={nodeListSx.group} data-testid="phone-current-cycle">
			<CycleUsage pct={row.pct} level={level} />
			{row.resetsAt != null && (
				<>
					<KeyValue
						label="Resets in"
						value={formatRateLimitTimeLeft(row.resetsAt, now)}
					/>
					<KeyValue label="Resets at" value={formatResetTime(row.resetsAt)} />
				</>
			)}
			<KeyValue label="Window" value={formatWindowLength(row.windowSeconds)} />
		</Box>
	);
}
