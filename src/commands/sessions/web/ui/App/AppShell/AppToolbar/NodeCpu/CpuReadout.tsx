import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import { CpuHistoryLine } from "./CpuHistoryLine";
import { cpuLevelColor } from "./cpuLevelColor";
import { cpuTooltip } from "./cpuTooltip";
import type { CpuReading } from "../../../../../../shared/CpuReading";

const readingSx = {
	display: "inline-flex",
	alignItems: "center",
	flexShrink: 0,
	gap: 0.75,
	p: 0.5,
	whiteSpace: "nowrap",
	cursor: "default",
	fontFamily: "fontFamilyMono",
	fontSize: "caption.fontSize",
	fontWeight: "fontWeightMedium",
} as const;

const percentSx = { width: "4ch", textAlign: "right" } as const;

/** `reading` is undefined until the node's first response arrives. */
export function CpuReadout({
	reading,
	machine,
	besidePicker,
}: {
	reading: CpuReading | undefined;
	machine: string;
	besidePicker: boolean;
}) {
	const percent = reading?.percent ?? null;

	return (
		<Tooltip title={cpuTooltip(machine, reading)} describeChild>
			<Box
				component="span"
				data-testid="node-cpu"
				sx={{
					...readingSx,
					color: cpuLevelColor(percent),
					ml: besidePicker ? 0 : 1.5,
				}}
			>
				CPU
				<CpuHistoryLine
					history={reading?.history ?? []}
					samples={reading?.samples}
				/>
				<Box component="span" sx={percentSx}>
					{percent === null ? "–" : `${percent}%`}
				</Box>
			</Box>
		</Tooltip>
	);
}
