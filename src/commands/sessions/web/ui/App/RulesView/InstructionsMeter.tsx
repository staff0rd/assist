import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import type { PayloadBudget } from "./payloadBudget";

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

const trackSx = (t: Theme) => ({
	position: "relative",
	height: t.tokens.density.meter.height,
	borderRadius: 999,
	bgcolor: "action.hover",
});

const markerSx = (left: string) => (t: Theme) => ({
	position: "absolute",
	left,
	top: -t.tokens.density.meter.markerOverhang,
	bottom: -t.tokens.density.meter.markerOverhang,
	width: 2,
	bgcolor: "text.primary",
});

export function InstructionsMeter({ budget }: { budget: PayloadBudget }) {
	const { shipped, rules, limit } = budget;
	const scale = Math.max(budget.chars, limit);
	return (
		<Box
			role="img"
			aria-label={`Shipped by assist ${shipped.toLocaleString()} chars, your rules ${rules.toLocaleString()} chars, limit at ${limit.toLocaleString()}`}
			sx={trackSx}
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
			<Box sx={markerSx(percent(limit, scale))} />
		</Box>
	);
}
