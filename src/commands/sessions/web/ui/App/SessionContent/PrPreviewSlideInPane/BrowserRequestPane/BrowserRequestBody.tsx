import { Typography } from "@mui/material";
import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";
import { BrowserRequestFacts } from "./BrowserRequestFacts";
import { browserRequestNotes } from "./browserRequestNotes";

export function BrowserRequestBody({
	request,
}: {
	request: BrowserRequestDetails;
}) {
	const { lead, small } = browserRequestNotes(request);
	return (
		<>
			<BrowserRequestFacts request={request} />
			{lead && <Typography variant="body1">{lead}</Typography>}
			{small.map((text) => (
				<Typography key={text} variant="body2" color="text.secondary">
					{text}
				</Typography>
			))}
		</>
	);
}
