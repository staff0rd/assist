import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { statusPillSx } from "../../designSystem/statusPillSx";
import type { PayloadBudget } from "./payloadBudget";

export function InstructionsTotal({ budget }: { budget: PayloadBudget }) {
	const { chars, limit, over } = budget;
	return (
		<Typography
			component="div"
			variant="body2"
			sx={{ display: "flex", alignItems: "center", gap: 1 }}
		>
			<Box component="span" sx={{ fontFamily: "fontFamilyMono" }}>
				<Box
					component="strong"
					sx={{ color: over > 0 ? "error.main" : "text.primary" }}
				>
					{chars.toLocaleString()}
				</Box>
				<Box component="span" sx={{ color: "text.secondary" }}>
					{` / ${limit.toLocaleString()} chars`}
				</Box>
			</Box>
			{over > 0 && (
				<Box component="span" sx={statusPillSx("error.main")}>
					Over by {over.toLocaleString()}
				</Box>
			)}
		</Typography>
	);
}
