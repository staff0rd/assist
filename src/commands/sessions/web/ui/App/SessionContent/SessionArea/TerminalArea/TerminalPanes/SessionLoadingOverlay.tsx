import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import type { SeedingInstall } from "../../../../../../../shared/SeedingInstall";
import { useElapsed } from "../../SessionAreaTopBar/ActiveSessionTopBar/SessionTopBar/SessionTopBarControls/SessionTopBarElapsed/useElapsed";
import { WorkflowOutput } from "../../TranscriptArea/WorkflowOutput";

export function SessionLoadingOverlay({
	label,
	install,
}: {
	label: string;
	install?: SeedingInstall;
}) {
	const elapsed = useElapsed(0, install?.startedAt ?? null);
	return (
		<Box
			sx={{
				position: "absolute",
				inset: 0,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: 2,
				px: 2,
				bgcolor: "background.default",
			}}
		>
			<CircularProgress size={28} />
			<Typography variant="body2" color="text.disabled">
				{label}
				{install && ` · ${elapsed}`}
			</Typography>
			{install && (
				<Box sx={{ width: "min(100%, 880px)" }}>
					<WorkflowOutput
						lines={install.lines}
						label="Install output"
						maxHeight="50vh"
					/>
				</Box>
			)}
		</Box>
	);
}
