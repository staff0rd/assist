import Box from "@mui/material/Box";
import type { PayloadSectionRow } from "./payloadSectionRows";
import { payloadSourceColor, payloadSourceLabel } from "./payloadSourceColor";

type Props = { source: PayloadSectionRow["source"] };

export function PayloadSwatch({ source }: Props) {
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
