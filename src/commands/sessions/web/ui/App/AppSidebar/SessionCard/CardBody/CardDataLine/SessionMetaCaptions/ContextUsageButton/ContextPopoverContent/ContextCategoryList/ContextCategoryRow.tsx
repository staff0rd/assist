import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { Theme } from "@mui/material/styles";
import type { ContextCategory } from "../../../../../../../../../../../../../shared/ContextBreakdown";

const rowSx = {
	display: "grid",
	gridTemplateColumns: "minmax(0, 1fr) auto",
	columnGap: 1,
	alignItems: "center",
	px: 1,
	py: 0.75,
} as const;

const trackSx = (t: Theme) => ({
	gridColumn: 1,
	height: t.tokens.density.meter.sectionBar,
	mt: 0.5,
	borderRadius: 999,
	bgcolor: "action.hover",
});

const barSx = {
	height: "100%",
	borderRadius: "inherit",
	bgcolor: "primary.main",
} as const;

export function ContextCategoryRow({
	category: { name, tokens },
	largest,
}: {
	category: ContextCategory;
	largest: number;
}) {
	const width = `${Math.max(1, (tokens / largest) * 100)}%`;
	return (
		<Box role="listitem" sx={rowSx}>
			<Typography variant="body2" noWrap>
				{name}
			</Typography>
			<Typography
				variant="caption"
				sx={{
					minWidth: 56,
					textAlign: "right",
					fontFamily: "fontFamilyMono",
					color: "text.secondary",
				}}
			>
				{tokens.toLocaleString("en")}
			</Typography>
			<Box sx={trackSx}>
				<Box sx={{ ...barSx, width }} />
			</Box>
		</Box>
	);
}
