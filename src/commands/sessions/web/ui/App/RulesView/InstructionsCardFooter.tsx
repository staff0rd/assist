import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { Link as RouterLink } from "react-router";
import { InstructionsLegend } from "./InstructionsLegend";
import type { PayloadBudget } from "./payloadBudget";
import {
	SuggestShorteningButton,
	type SuggestShortening,
} from "./SuggestShorteningButton";

type Props = { budget: PayloadBudget; shortening: SuggestShortening };

export function InstructionsCardFooter({ budget, shortening }: Props) {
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
			<Stack
				direction="row"
				sx={{ flexWrap: "wrap", alignItems: "center", gap: 1 }}
			>
				<Button
					component={RouterLink}
					to="/rules/payload"
					variant="outlined"
					size="small"
				>
					View full payload
				</Button>
				{budget.omitted > 0 && <SuggestShorteningButton {...shortening} />}
			</Stack>
		</Stack>
	);
}
