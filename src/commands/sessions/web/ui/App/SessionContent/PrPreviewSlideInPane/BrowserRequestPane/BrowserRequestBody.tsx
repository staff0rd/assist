import { Typography } from "@mui/material";
import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";
import { BrowserRequestFacts } from "./BrowserRequestFacts";
import { BrowserRequestScript } from "./BrowserRequestScript";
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
			{request.script !== undefined && (
				<BrowserRequestScript script={request.script} />
			)}
			{lead && <Typography variant="body1">{lead}</Typography>}
			{small.map((text) => (
				<Typography key={text} variant="body2" color="text.secondary">
					{text}
				</Typography>
			))}
		</>
	);
}
