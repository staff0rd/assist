import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { openRulesPanel } from "../useRulesPanel";
import { InstructionsTotal } from "./InstructionsTotal";
import type { PayloadBudget } from "./payloadBudget";
import { PayloadHeaderActions } from "./PayloadHeaderActions";
import type { SuggestShortening } from "./SuggestShorteningButton";

type Props = {
	markdown: string;
	budget: PayloadBudget;
	shortening: SuggestShortening;
};

export function PayloadHeader({ markdown, budget, shortening }: Props) {
	return (
		<Box
			component="header"
			sx={{
				display: "flex",
				flexWrap: "wrap",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 1.5,
				mb: 2,
			}}
		>
			<Box
				sx={{
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					gap: 1.5,
				}}
			>
				<Button
					onClick={() => openRulesPanel("rules")}
					variant="outlined"
					size="small"
					startIcon={<ArrowBackIcon />}
				>
					Rules
				</Button>
				<InstructionsTotal budget={budget} />
			</Box>
			<PayloadHeaderActions markdown={markdown} shortening={shortening} />
		</Box>
	);
}
