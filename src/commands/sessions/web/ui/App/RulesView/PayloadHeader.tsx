import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { repoLabel } from "../repoLabel";
import { InstructionsTotal } from "./InstructionsTotal";
import type { PayloadBudget } from "./payloadBudget";
import { PayloadHeaderActions } from "./PayloadHeaderActions";
import type { SuggestShortening } from "./SuggestShorteningButton";

type Props = {
	cwd: string;
	markdown: string;
	budget: PayloadBudget;
	shortening: SuggestShortening;
};

export function PayloadHeader({ cwd, markdown, budget, shortening }: Props) {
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
					component={RouterLink}
					to="/rules"
					variant="outlined"
					size="small"
					startIcon={<ArrowBackIcon />}
				>
					Rules
				</Button>
				<Box>
					<Typography variant="h6" component="h1">
						Session instructions payload
					</Typography>
					<Typography variant="body2" color="text.secondary">
						What assist advise sends sessions in {repoLabel(cwd)}
					</Typography>
				</Box>
				<InstructionsTotal budget={budget} />
			</Box>
			<PayloadHeaderActions
				markdown={markdown}
				shortening={budget.omitted > 0 ? shortening : undefined}
			/>
		</Box>
	);
}
