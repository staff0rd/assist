import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";
import { cpuTooltip } from "./cpuTooltip";
import { usePolledCpu } from "./usePolledCpu";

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
	color: (t: Theme) => t.tokens.color.onAppBar.secondary,
} as const;

const percentSx = { width: "4ch", textAlign: "right" } as const;

export function PolledCpu({
	node,
	machine,
	besidePicker,
}: {
	node: string | undefined;
	machine: string;
	besidePicker: boolean;
}) {
	const polled = usePolledCpu(node);
	if (polled === "unavailable") return null;
	const percent = polled?.percent ?? null;

	return (
		<Tooltip title={cpuTooltip(machine, polled)} describeChild>
			<Box
				component="span"
				data-testid="node-cpu"
				sx={{ ...readingSx, ml: besidePicker ? 0 : 1.5 }}
			>
				CPU
				<Box component="span" sx={percentSx}>
					{percent === null ? "–" : `${percent}%`}
				</Box>
			</Box>
		</Tooltip>
	);
}
