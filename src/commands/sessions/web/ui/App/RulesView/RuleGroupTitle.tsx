import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { RuleScope } from "../../../../../rules/types";
import { scopeWhere } from "./scopeWhere";

const titleSx = {
	flex: 1,
	minWidth: 0,
	display: "flex",
	flexWrap: "wrap",
	alignItems: "baseline",
	columnGap: 1,
} as const;

export function RuleGroupTitle({ scope }: { scope: RuleScope }) {
	return (
		<Box sx={titleSx}>
			<Typography
				variant="subtitle2"
				component="h2"
				sx={{ overflowWrap: "anywhere" }}
			>
				{scope.name}
			</Typography>
			<Typography variant="caption" color="text.secondary">
				{scopeWhere(scope)}
			</Typography>
		</Box>
	);
}
