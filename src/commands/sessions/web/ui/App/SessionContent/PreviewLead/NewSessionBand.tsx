import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { NewSessionDetails } from "../../../../../shared/newSessionDetailsSchema";
import type { BranchCheck } from "../PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useBranchCheck";
import { BranchCheckStatus } from "./NewSessionBand/BranchCheckStatus";
import { NewSessionBranch } from "./NewSessionBand/NewSessionBranch";
import { newSessionBandSx } from "./NewSessionBand/newSessionBandSx";

export function NewSessionBand({
	newSession: { repo, branch },
	branchCheck,
	card = false,
}: {
	newSession: NewSessionDetails;
	/** Where the branch starts on a picked node, shown instead of where it starts by default. */
	branchCheck: BranchCheck | undefined;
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
			{branchCheck ? (
				<BranchCheckStatus check={branchCheck} />
			) : (
				branch && <NewSessionBranch branch={branch} />
			)}
		</Box>
	);
}
