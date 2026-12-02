import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { repoLabel } from "../repoLabel";
import { useCopyFeedback } from "../useCopyFeedback";
import { InstructionsTotal } from "./InstructionsTotal";
import type { PayloadBudget } from "./payloadBudget";

type Props = { cwd: string; markdown: string; budget: PayloadBudget };

export function PayloadHeader({ cwd, markdown, budget }: Props) {
	const { copied, copy } = useCopyFeedback(markdown);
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
			<Button variant="outlined" size="small" onClick={copy}>
				{copied ? "Copied" : "Copy"}
			</Button>
		</Box>
	);
}
