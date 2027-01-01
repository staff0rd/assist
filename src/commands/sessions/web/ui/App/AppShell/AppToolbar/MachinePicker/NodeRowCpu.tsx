import Box from "@mui/material/Box";
import type { CpuReading } from "../../../../../../shared/CpuReading";
import { CpuHistoryLine } from "../NodeCpu/CpuHistoryLine";
import { cpuLevelColor } from "../NodeCpu/cpuLevelColor";

const readingSx = {
	display: "inline-flex",
	alignItems: "center",
	justifySelf: "end",
	gap: 0.75,
	fontFamily: "fontFamilyMono",
	fontSize: "caption.fontSize",
	fontWeight: "fontWeightMedium",
} as const;

const percentSx = { width: "4ch", textAlign: "right" } as const;

/** The node's CPU column in a picker row; empty when there is no reading to show. */
export function NodeRowCpu({
	reading,
}: {
	reading: CpuReading | "unavailable" | undefined;
}) {
	if (!reading || reading === "unavailable") {
		return <span data-testid="node-row-cpu" />;
	}
	return (
		<Box
			component="span"
			data-testid="node-row-cpu"
			sx={{ ...readingSx, color: cpuLevelColor(reading.percent, "onMenu") }}
		>
			<CpuHistoryLine
				history={reading.history ?? []}
				samples={reading.samples}
			/>
			<Box component="span" sx={percentSx}>
				{reading.percent === null ? "–" : `${reading.percent}%`}
			</Box>
		</Box>
	);
}
