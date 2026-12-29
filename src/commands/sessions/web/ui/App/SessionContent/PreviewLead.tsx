import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import type { NewSessionDetails } from "../../../../shared/newSessionDetailsSchema";
import type { BranchCheck } from "./PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useBranchCheck";
import { NewSessionBand } from "./PreviewLead/NewSessionBand";

/** What sits between a preview's header and body: where a new session starts, else the given links. */
export function PreviewLead({
	newSession,
	branchCheck,
	children,
}: {
	newSession: NewSessionDetails | undefined;
	branchCheck: BranchCheck | undefined;
	children: ReactNode;
}) {
	if (!newSession)
		return (
			<>
				{children}
				<Divider />
			</>
		);
	return (
		<>
			<NewSessionBand newSession={newSession} branchCheck={branchCheck} />
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ px: 2.5, pt: 2 }}
			>
				First prompt
			</Typography>
		</>
	);
}
