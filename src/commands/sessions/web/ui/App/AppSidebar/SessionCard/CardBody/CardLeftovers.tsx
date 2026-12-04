import Box from "@mui/material/Box";
import { sessionTextSize } from "../../../sessionTextSize";

const listSx = {
	gridColumn: "2 / -1",
	gridRow: 3,
	m: "4px 0 0",
	pl: "14px",
	fontSize: sessionTextSize("0.75rem"),
	lineHeight: "17px",
	color: "text.primary",
	overflowWrap: "anywhere",
} as const;

export function CardLeftovers({ leftovers }: { leftovers?: string[] }) {
	if (!leftovers?.length) return null;
	return (
		<Box component="ul" sx={listSx} data-testid="card-leftovers">
			{leftovers.map((item, i) => (
				<li key={`${i}:${item}`}>{item}</li>
			))}
		</Box>
	);
}
