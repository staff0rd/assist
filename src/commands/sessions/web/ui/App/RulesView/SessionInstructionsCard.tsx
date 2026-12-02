import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { InstructionsCardFooter } from "./InstructionsCardFooter";
import { InstructionsMeter } from "./InstructionsMeter";
import { InstructionsTotal } from "./InstructionsTotal";
import type { PayloadBudget } from "./payloadBudget";
import type { SuggestShortening } from "./SuggestShorteningButton";

function overLimitWarning({ lastPreviewed }: PayloadBudget): string {
	const unread = lastPreviewed
		? ` Everything after ${lastPreviewed} is likely unread.`
		: "";
	return `Over the limit, Claude Code saves the instructions to a file and shows sessions only a ~2 KB preview.${unread}`;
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
				{budget.over > 0 && (
					<Alert severity="error">{overLimitWarning(budget)}</Alert>
				)}
			</Stack>
		</Paper>
	);
}
