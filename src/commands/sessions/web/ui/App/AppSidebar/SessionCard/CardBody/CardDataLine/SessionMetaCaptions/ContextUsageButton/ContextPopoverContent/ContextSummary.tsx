import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ContextBreakdown } from "../../../../../../../../../../../../shared/ContextBreakdown";
import { ContextMeter } from "./ContextSummary/ContextMeter";
import { modelLabel } from "../../../../../../../../modelLabel";
import { shortTokens } from "./ContextSummary/shortTokens";

const captionRowSx = {
	display: "flex",
	justifyContent: "space-between",
	gap: 1.5,
	mt: 1,
	color: "text.secondary",
} as const;

export function ContextSummary({
	breakdown,
	usedPct,
}: {
	breakdown: ContextBreakdown | undefined;
	usedPct: number;
}) {
	const percent = breakdown ? Math.round(breakdown.percentage) : usedPct;
	const [figure, detail] = breakdown
		? [
				breakdown.totalTokens.toLocaleString("en"),
				`of ${shortTokens(breakdown.windowTokens)} tokens · ${percent}%`,
			]
		: [`${percent}%`, "of the context window"];

	return (
		<>
			<Typography variant="h5" sx={{ fontWeight: 600, mt: 0.5, mb: 1.5 }}>
				{figure}{" "}
				<Typography
					component="span"
					variant="body2"
					sx={{ color: "text.secondary" }}
				>
					{detail}
				</Typography>
			</Typography>
			<ContextMeter breakdown={breakdown} percent={percent} />
			{breakdown && (
				<Box sx={captionRowSx}>
					<Typography variant="caption">
						{modelLabel(breakdown.model)}
					</Typography>
					{breakdown.compactsAt !== undefined && (
						<Typography variant="caption">
							Compacts at {shortTokens(breakdown.compactsAt)}
						</Typography>
					)}
				</Box>
			)}
		</>
	);
}
