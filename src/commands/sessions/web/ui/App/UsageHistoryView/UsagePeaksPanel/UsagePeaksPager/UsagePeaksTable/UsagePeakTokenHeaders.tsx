import TableCell from "@mui/material/TableCell";
import Tooltip from "@mui/material/Tooltip";

const TOKEN_HEADERS = [
	{
		label: "Input",
		tooltip:
			"Uncached input tokens from sessions run by assist daemons. claude.ai and other usage outside assist isn't counted.",
	},
	{
		label: "Cache write",
		tooltip: "Input tokens written to the prompt cache.",
	},
	{
		label: "Cache read",
		tooltip:
			"Input tokens served from the prompt cache, billed at a fraction of the input rate.",
	},
	{ label: "Output", tooltip: "Output tokens generated." },
];

export function UsagePeakTokenHeaders() {
	return TOKEN_HEADERS.map(({ label, tooltip }) => (
		<TableCell key={label} align="right">
			<Tooltip title={tooltip}>
				<span>{label}</span>
			</Tooltip>
		</TableCell>
	));
}
