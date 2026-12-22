import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { statusPillSx } from "../../designSystem/statusPillSx";
import type { PayloadBudget } from "./payloadBudget";

export function InstructionsTotal({ budget }: { budget: PayloadBudget }) {
	const { loaded, omitted } = budget;
	return (
		<Typography
			component="div"
			variant="body2"
			sx={{ display: "flex", alignItems: "center", gap: 1 }}
		>
			<Box component="span" sx={{ fontFamily: "fontFamilyMono" }}>
				<Box
					component="strong"
					sx={{ color: omitted > 0 ? "error.main" : "text.primary" }}
				>
					{loaded.toLocaleString()}
				</Box>
				<Box component="span" sx={{ color: "text.secondary" }}>
					{" chars loaded"}
				</Box>
			</Box>
			{omitted > 0 && (
				<Box component="span" sx={statusPillSx("error.main")}>
					{omitted.toLocaleString()} not loaded
				</Box>
			)}
		</Typography>
	);
}
