import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import type { NewSessionDetails } from "../../../../shared/newSessionDetailsSchema";
import { NewSessionBand } from "./PreviewLead/NewSessionBand";

/** What sits between a preview's header and body: where a new session starts, else the given links. */
export function PreviewLead({
	newSession,
	children,
}: {
	newSession: NewSessionDetails | undefined;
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
			<NewSessionBand newSession={newSession} />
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
