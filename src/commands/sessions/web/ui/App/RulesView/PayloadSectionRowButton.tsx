import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import type { PayloadSectionRow } from "./payloadSectionRows";
import { payloadSourceColor, payloadSourceLabel } from "./payloadSourceColor";
import { scrollToAnchor } from "./scrollToAnchor";

export function PayloadSectionRowButton({ row }: { row: PayloadSectionRow }) {
	return (
		<ButtonBase
			onClick={() => scrollToAnchor(row.anchor)}
			aria-label={`${row.title}, ${payloadSourceLabel[row.source]}, ${row.chars.toLocaleString()} chars`}
			sx={{
				display: "grid",
				gridTemplateColumns: "minmax(0, 1fr) auto",
				alignItems: "center",
				gap: 1,
				px: 1,
				py: 0.75,
				borderRadius: 1,
				textAlign: "left",
				"&:hover": { bgcolor: "action.hover" },
			}}
		>
			<Box
				sx={{ display: "flex", flexDirection: "column", gap: 0.5, minWidth: 0 }}
			>
				<Typography variant="caption" noWrap>
					{row.title}
				</Typography>
				<Box
					sx={(t) => ({
						height: t.tokens.density.meter.sectionBar,
						borderRadius: 999,
						bgcolor: "action.hover",
					})}
				>
					<Box
						sx={{
							width: `${row.share * 100}%`,
							height: "100%",
							borderRadius: "inherit",
							bgcolor: payloadSourceColor[row.source],
						}}
					/>
				</Box>
			</Box>
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ fontFamily: "fontFamilyMono" }}
			>
				{row.chars.toLocaleString()}
			</Typography>
		</ButtonBase>
	);
}
