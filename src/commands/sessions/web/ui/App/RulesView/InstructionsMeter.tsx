import Box from "@mui/material/Box";
import { meterSx } from "../meterSx";
import type { PayloadBudget } from "./payloadBudget";

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

export function InstructionsMeter({ budget }: { budget: PayloadBudget }) {
	const { shipped, rules, limit } = budget;
	const scale = Math.max(budget.chars, limit);
	return (
		<Box
			role="img"
			aria-label={`Shipped by assist ${shipped.toLocaleString()} chars, your rules ${rules.toLocaleString()} chars, limit at ${limit.toLocaleString()}`}
			sx={meterSx.track}
		>
			<Box
				sx={{
					display: "flex",
					height: "100%",
					borderRadius: "inherit",
					overflow: "hidden",
				}}
			>
				<Box sx={{ width: percent(shipped, scale), bgcolor: "primary.main" }} />
				<Box sx={{ width: percent(rules, scale), bgcolor: "warning.main" }} />
			</Box>
			<Box sx={meterSx.marker(percent(limit, scale))} />
		</Box>
	);
}
