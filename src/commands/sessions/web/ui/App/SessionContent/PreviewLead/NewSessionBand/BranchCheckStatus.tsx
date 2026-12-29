import Typography from "@mui/material/Typography";
import type { BranchCheck } from "../../PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useBranchCheck";
import { NewSessionBranch } from "./NewSessionBranch";

export function BranchCheckStatus({ check }: { check: BranchCheck }) {
	if (check.kind === "resolved")
		return <NewSessionBranch branch={check.branch} />;
	if (check.kind === "checking")
		return (
			<Typography role="status" variant="body2" color="text.secondary">
				Checking the branch on {check.node}…
			</Typography>
		);
	return (
		<Typography
			role="alert"
			variant="body2"
			color="error"
			sx={{ overflowWrap: "anywhere" }}
		>
			Can't start on {check.node}: {check.reason}
		</Typography>
	);
}
