import { Box, Typography } from "@mui/material";
import type { RefineThreadEntry } from "./RefineThreadEntry";

const LABELS = {
	note: "You",
	reply: "Agent",
	revised: "Agent revised",
} as const;

export function RefineCriterionThread({
	entries,
}: {
	entries: RefineThreadEntry[] | undefined;
}) {
	if (!entries?.length) return null;
	return (
		<Box
			component="ul"
			aria-label="Criterion thread"
			sx={{
				gridColumn: "2 / -1",
				m: 0,
				mt: 0.5,
				pl: 1.5,
				listStyle: "none",
				borderLeft: 2,
				borderColor: "divider",
			}}
		>
			{entries.map((entry, i) => (
				<Box component="li" key={`${i}-${entry.kind}`} sx={{ py: 0.25 }}>
					<Typography
						variant="caption"
						sx={{
							color: entry.from === "agent" ? "info.main" : "text.secondary",
							fontWeight: 600,
							mr: 0.75,
						}}
					>
						{LABELS[entry.kind]}
					</Typography>
					<Typography
						variant="body2"
						component="span"
						sx={{ whiteSpace: "pre-wrap" }}
					>
						{entry.text}
					</Typography>
				</Box>
			))}
		</Box>
	);
}
