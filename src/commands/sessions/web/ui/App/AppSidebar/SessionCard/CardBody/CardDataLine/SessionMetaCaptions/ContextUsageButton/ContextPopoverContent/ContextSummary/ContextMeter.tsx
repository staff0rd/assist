import Box from "@mui/material/Box";
import type { ContextBreakdown } from "../../../../../../../../../../../../../shared/ContextBreakdown";
import { meterSx } from "../../../../../../../../meterSx";

const share = (tokens: number, window: number) =>
	`${Math.min(100, (tokens / window) * 100)}%`;

export function ContextMeter({
	breakdown,
	percent,
}: {
	breakdown: ContextBreakdown | undefined;
	percent: number;
}) {
	const compactsAt = breakdown?.compactsAt;
	const compacts =
		compactsAt === undefined
			? ""
			: `, compacts at ${compactsAt.toLocaleString("en")} tokens`;
	const width = breakdown
		? share(breakdown.totalTokens, breakdown.windowTokens)
		: share(percent, 100);

	return (
		<Box
			role="img"
			aria-label={`${percent}% used${compacts}`}
			sx={meterSx.track}
		>
			<Box
				sx={{
					width,
					height: "100%",
					borderRadius: "inherit",
					bgcolor: "primary.main",
				}}
			/>
			{breakdown && compactsAt !== undefined && (
				<Box
					data-testid="context-compact-marker"
					sx={meterSx.marker(share(compactsAt, breakdown.windowTokens))}
				/>
			)}
		</Box>
	);
}
