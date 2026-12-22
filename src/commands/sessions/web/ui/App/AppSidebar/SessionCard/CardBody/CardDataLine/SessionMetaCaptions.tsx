import Typography from "@mui/material/Typography";
import type { HarnessKind } from "../../../../../../../../../shared/harnesses";
import { sessionTypeSize } from "../../../../sessionTypeSize";
import { ContextUsageButton } from "./SessionMetaCaptions/ContextUsageButton";
import { contextPercentSx } from "./SessionMetaCaptions/contextPercentSx";

const captionSize = sessionTypeSize("caption");

export function SessionMetaCaptions({
	sessionId,
	restored,
	usedPct,
	harness,
	undurable,
}: {
	sessionId: string;
	restored?: boolean;
	usedPct?: number;
	harness?: HarnessKind;
	undurable?: { reason: string };
}) {
	return (
		<>
			{undurable && (
				<Typography
					variant="caption"
					sx={{ color: "warning.main", fontSize: captionSize }}
				>
					{undurable.reason}
				</Typography>
			)}
			{restored !== undefined && (
				<Typography
					variant="caption"
					sx={{
						color: restored ? "success.main" : "warning.main",
						fontSize: captionSize,
					}}
				>
					{restored ? "restored" : "not restored"}
				</Typography>
			)}
			{usedPct !== undefined &&
				(harness === "claude-sdk" ? (
					<ContextUsageButton sessionId={sessionId} usedPct={usedPct} />
				) : (
					<Typography variant="caption" sx={contextPercentSx(usedPct, harness)}>
						{Math.round(usedPct)}%
					</Typography>
				))}
		</>
	);
}
