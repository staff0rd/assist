import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import type { SdkShellChunk } from "../../../../../shared/SdkShellRow";
import { StartupOutput } from "./StartupTerminal/StartupOutput";
import { sessionTextSize } from "../../sessionTextSize";
import { useElapsed } from "./SessionAreaTopBar/ActiveSessionTopBar/SessionTopBar/SessionTopBarControls/SessionTopBarElapsed/useElapsed";
import { SdkTailDots } from "./TranscriptArea/SdkTailDots";

const paneSx = {
	flex: 1,
	minWidth: 0,
	minHeight: 0,
	display: "flex",
	flexDirection: "column",
	bgcolor: (t: Theme) => t.tokens.terminal.background,
} as const;

const statusSx = {
	flex: "none",
	display: "flex",
	alignItems: "center",
	gap: 1.25,
	px: 1.5,
	py: 1,
	fontSize: sessionTextSize(13),
	color: "text.secondary",
	borderBottom: 1,
	borderColor: (t: Theme) => t.tokens.color.lineSoft,
} as const;

const labelSx = {
	minWidth: 0,
	overflow: "hidden",
	overflowWrap: "anywhere",
	display: "-webkit-box",
	WebkitBoxOrient: "vertical",
	WebkitLineClamp: 2,
} as const;

export function StartupTerminal({
	label,
	startedAt,
	lines,
}: {
	label: string;
	startedAt: number;
	lines: SdkShellChunk[];
}) {
	const elapsed = useElapsed(0, startedAt);
	return (
		<Box sx={paneSx}>
			<Box sx={statusSx}>
				<SdkTailDots />
				<Box component="span" role="status" sx={labelSx}>
					{label}
				</Box>
				<Box
					component="span"
					aria-label="Startup time"
					sx={{ flex: "none", ml: "auto", fontVariantNumeric: "tabular-nums" }}
				>
					{elapsed}
				</Box>
			</Box>
			<StartupOutput lines={lines} />
		</Box>
	);
}
