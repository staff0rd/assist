import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import type { SeedingInstall } from "../../../../../shared/SeedingInstall";
import { InstallOutput } from "./InstallTerminal/InstallOutput";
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

export function InstallTerminal({
	label,
	install,
}: {
	label: string;
	install: SeedingInstall;
}) {
	const elapsed = useElapsed(0, install.startedAt);
	return (
		<Box sx={paneSx}>
			<Box sx={statusSx}>
				<SdkTailDots />
				<span role="status">{label}</span>
				<Box
					component="span"
					aria-label="Install time"
					sx={{ ml: "auto", fontVariantNumeric: "tabular-nums" }}
				>
					{elapsed}
				</Box>
			</Box>
			<InstallOutput lines={install.lines} />
		</Box>
	);
}
