import { useTheme } from "@mui/material/styles";
import { cpuHistorySamples } from "../../../../../../shared/cpuHistorySamples";

/** `samples` is how many readings span the full width; peers that do not report it hold a minute. */
export function CpuHistoryLine({
	history,
	samples = cpuHistorySamples,
}: {
	history: number[];
	samples?: number;
}) {
	const { width, height, strokeWidth } = useTheme().tokens.sparkline;
	const span = Math.max(2, samples);
	const step = width / (span - 1);
	const plotHeight = height - strokeWidth;
	const recent = history.slice(-span);
	// why: the newest sample sits at the right edge, so a line still filling up grows leftwards
	const start = width - (recent.length - 1) * step;
	const points = recent.map((percent, i) => {
		const y = strokeWidth / 2 + plotHeight * (1 - percent / 100);
		return `${start + i * step},${y}`;
	});

	return (
		<svg
			width={width}
			height={height}
			aria-hidden="true"
			data-testid="node-cpu-history"
		>
			<polyline
				fill="none"
				stroke="currentColor"
				strokeWidth={strokeWidth}
				points={points.join(" ")}
			/>
		</svg>
	);
}
