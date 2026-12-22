import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import type { SeedingInstall } from "../../../../../../../shared/SeedingInstall";
import { InstallTerminal } from "../../InstallTerminal";

const overlaySx = {
	position: "absolute",
	inset: 0,
	display: "flex",
	flexDirection: "column",
} as const;

export function SessionLoadingOverlay({
	label,
	install,
}: {
	label: string;
	install?: SeedingInstall;
}) {
	if (install)
		return (
			<Box sx={overlaySx}>
				<InstallTerminal label={label} install={install} />
			</Box>
		);
	return (
		<Box
			sx={{
				...overlaySx,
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
			</Typography>
		</Box>
	);
}
