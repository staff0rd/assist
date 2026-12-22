import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { InstructionsCardFooter } from "./InstructionsCardFooter";
import { InstructionsMeter } from "./InstructionsMeter";
import { InstructionsTotal } from "./InstructionsTotal";
import type { PayloadBudget } from "./payloadBudget";
import type { SuggestShortening } from "./SuggestShorteningButton";

function omittedWarning({ omitted, cutSection }: PayloadBudget): string {
	const from = cutSection ? `, from ${cutSection} on,` : "";
	return `The last ${omitted.toLocaleString()} chars${from} do not fit in the session-start hooks and are not loaded. Sessions are told what is missing.`;
}

type Props = { budget: PayloadBudget; shortening: SuggestShortening };

export function SessionInstructionsCard({ budget, shortening }: Props) {
	return (
		<Paper
			variant="outlined"
			component="section"
			aria-labelledby="session-instructions-heading"
			sx={{ px: 2.5, py: 2, mb: 2 }}
		>
			<Stack spacing={1.5}>
				<Stack
					direction="row"
					sx={{
						flexWrap: "wrap",
						alignItems: "baseline",
						justifyContent: "space-between",
						gap: 1,
					}}
				>
					<Typography
						id="session-instructions-heading"
						variant="subtitle2"
						component="h2"
					>
						Session instructions
					</Typography>
					<InstructionsTotal budget={budget} />
				</Stack>
				<InstructionsMeter budget={budget} />
				<InstructionsCardFooter budget={budget} shortening={shortening} />
				{budget.omitted > 0 && (
					<Alert severity="error">{omittedWarning(budget)}</Alert>
				)}
			</Stack>
		</Paper>
	);
}
