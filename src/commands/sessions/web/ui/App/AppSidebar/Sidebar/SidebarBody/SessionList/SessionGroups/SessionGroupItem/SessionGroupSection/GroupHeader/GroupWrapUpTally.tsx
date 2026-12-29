import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useEffect } from "react";
import { narrowGroupQuery } from "./narrowGroupQuery";
import type { SessionInfo } from "../../../../../../../../../types";
import { useWrapUpContext } from "../../../../../../../wrapUp/useWrapUpContext";
import {
	isWrapUpActive,
	wrapUpTally,
} from "../../../../../../../wrapUp/wrapUpTally";

const tallySx = {
	flexShrink: 0,
	color: "text.secondary",
	fontVariantNumeric: "tabular-nums",
	whiteSpace: "nowrap",
	[narrowGroupQuery]: { order: 1, flexBasis: "100%", whiteSpace: "normal" },
} as const;

function plural(count: number, noun: string): string {
	return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export function GroupWrapUpTally({
	groupKey,
	sessions,
}: {
	groupKey: string;
	sessions: SessionInfo[];
}) {
	const { runs, end, offlineNodes } = useWrapUpContext();
	const run = runs[groupKey];
	const tally = run && wrapUpTally(run.ids, sessions, offlineNodes);
	const active = tally ? isWrapUpActive(tally, run.startedAt) : false;
	useEffect(() => {
		if (run && !active) end(groupKey);
	}, [run, active, end, groupKey]);
	if (!tally || !active) return null;

	return (
		<Typography variant="caption" sx={tallySx} data-testid="wrap-up-tally">
			{tally.closed} closed ·{" "}
			<Box component="span" sx={{ color: "warning.main" }}>
				{plural(tally.leftovers, "leftover")}
			</Box>{" "}
			· {tally.wrappingUp} wrapping up
			{tally.unreachable > 0 && ` · ${tally.unreachable} unreachable`}
		</Typography>
	);
}
