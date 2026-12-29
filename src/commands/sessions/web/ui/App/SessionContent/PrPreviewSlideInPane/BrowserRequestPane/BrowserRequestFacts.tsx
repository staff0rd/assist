import { Box } from "@mui/material";
import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";

const factsSx = {
	m: 0,
	display: "grid",
	gridTemplateColumns: "auto minmax(0, 1fr)",
	columnGap: 1.75,
	rowGap: 0.75,
	typography: "body2",
	"& dt": { color: "text.secondary" },
	"& dd": { m: 0, overflowWrap: "anywhere" },
} as const;

export function BrowserRequestFacts({
	request: { doing, tab, browser, signin },
}: {
	request: BrowserRequestDetails;
}) {
	return (
		<Box component="dl" sx={factsSx}>
			{doing && (
				<>
					<dt>Doing</dt>
					<dd>{doing}</dd>
				</>
			)}
			{tab && (
				<>
					<dt>{signin ? "Page" : "Tab"}</dt>
					<dd>{tab}</dd>
				</>
			)}
			<dt>Browser</dt>
			<dd>{browser}</dd>
		</Box>
	);
}
