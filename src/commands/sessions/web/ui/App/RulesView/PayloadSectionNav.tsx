import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { PayloadSectionRowButton } from "./PayloadSectionRowButton";
import { payloadSectionRows } from "./payloadSectionRows";
import { payloadSourceColor, payloadSourceLabel } from "./payloadSourceColor";

function Swatch({ source }: { source: "shipped" | "rules" }) {
	return (
		<Box
			component="span"
			sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}
		>
			<Box
				component="span"
				sx={(t) => ({
					width: t.tokens.density.meter.swatch,
					height: t.tokens.density.meter.swatch,
					borderRadius: 0.5,
					bgcolor: payloadSourceColor[source],
				})}
			/>
			{payloadSourceLabel[source]}
		</Box>
	);
}

export function PayloadSectionNav({ payload }: { payload: AdvicePayload }) {
	return (
		<Paper
			variant="outlined"
			component="nav"
			aria-label="Sections by size"
			sx={{
				flex: "1 1 280px",
				maxWidth: { md: 340 },
				position: { md: "sticky" },
				top: { md: 16 },
				p: 1.5,
				display: "flex",
				flexDirection: "column",
				gap: 0.25,
			}}
		>
			<Typography
				variant="overline"
				color="text.secondary"
				sx={{ display: "flex", justifyContent: "space-between", px: 1 }}
			>
				<span>Section</span>
				<span>Chars</span>
			</Typography>
			{payloadSectionRows(payload).map((row) => (
				<PayloadSectionRowButton key={row.anchor} row={row} />
			))}
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, px: 1, pt: 1 }}
			>
				<Swatch source="shipped" />
				<Swatch source="rules" />
			</Typography>
		</Paper>
	);
}
