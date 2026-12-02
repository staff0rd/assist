import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { Link as RouterLink } from "react-router";
import { InstructionsLegend } from "./InstructionsLegend";
import type { PayloadBudget } from "./payloadBudget";

export function InstructionsCardFooter({ budget }: { budget: PayloadBudget }) {
	return (
		<Stack
			direction="row"
			sx={{
				flexWrap: "wrap",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 1,
			}}
		>
			<InstructionsLegend budget={budget} />
			<Button
				component={RouterLink}
				to="/rules/payload"
				variant="outlined"
				size="small"
			>
				View full payload
			</Button>
		</Stack>
	);
}
