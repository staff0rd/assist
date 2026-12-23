import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { NewSessionDetails } from "../../../../../shared/newSessionDetailsSchema";
import { NewSessionBranch } from "./NewSessionBand/NewSessionBranch";
import { newSessionBandSx } from "./NewSessionBand/newSessionBandSx";

export function NewSessionBand({
	newSession: { repo, branch },
	card = false,
}: {
	newSession: NewSessionDetails;
	/** Inset as a rounded block, for the phone card. */
	card?: boolean;
}) {
	const sx = card ? newSessionBandSx.card : newSessionBandSx.pane;
	return (
		<Box sx={sx.band} data-testid="new-session-band">
			<Typography variant="caption" color="text.secondary">
				Starts in
			</Typography>
			<Box sx={sx.repo}>{repo}</Box>
			{branch && <NewSessionBranch branch={branch} />}
		</Box>
	);
}
