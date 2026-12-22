import Box from "@mui/material/Box";
import { meterSx } from "../meterSx";
import type { PayloadBudget } from "./payloadBudget";

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

export function InstructionsMeter({ budget }: { budget: PayloadBudget }) {
	const { chars, shipped, rules, shared, loaded, omitted } = budget;
	return (
		<Box
			role="img"
			aria-label={`Shipped by assist ${shipped.toLocaleString()} chars, your rules ${rules.toLocaleString()} chars, shared rules ${shared.toLocaleString()} chars${omitted > 0 ? `, first ${loaded.toLocaleString()} loaded` : ""}`}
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
				<Box sx={{ width: percent(shipped, chars), bgcolor: "primary.main" }} />
				<Box sx={{ width: percent(rules, chars), bgcolor: "warning.main" }} />
				<Box sx={{ width: percent(shared, chars), bgcolor: "check.main" }} />
			</Box>
			{omitted > 0 && <Box sx={meterSx.marker(percent(loaded, chars))} />}
		</Box>
	);
}
