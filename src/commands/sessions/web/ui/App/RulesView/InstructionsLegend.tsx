import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { PayloadBudget } from "./payloadBudget";

function LegendItem({ color, label }: { color: string; label: string }) {
	return (
		<Box
			component="span"
			sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
		>
			<Box
				component="span"
				sx={(t) => ({
					width: t.tokens.density.meter.swatch,
					height: t.tokens.density.meter.swatch,
					borderRadius: 0.5,
					bgcolor: color,
				})}
			/>
			{label}
		</Box>
	);
}

export function InstructionsLegend({ budget }: { budget: PayloadBudget }) {
	return (
		<Typography
			variant="caption"
			color="text.secondary"
			sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}
		>
			<LegendItem
				color="primary.main"
				label={`Shipped by assist · ${budget.shipped.toLocaleString()}`}
			/>
			<LegendItem
				color="warning.main"
				label={`Your rules · ${budget.rules.toLocaleString()}`}
			/>
			<LegendItem
				color="check.main"
				label={`Shared rules · ${budget.shared.toLocaleString()}`}
			/>
			{budget.omitted > 0 && (
				<LegendItem
					color="text.primary"
					label={`Loaded up to · ${budget.loaded.toLocaleString()}`}
				/>
			)}
		</Typography>
	);
}
