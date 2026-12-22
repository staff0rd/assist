import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import type { ContextCategory } from "../../../../../../../../../../../../../../shared/ContextBreakdown";
import { ContextTokenCount } from "../ContextTokenCount";

const chevronSx = (open: boolean) => (t: Theme) => ({
	color: "text.secondary",
	transform: open ? "rotate(90deg)" : "none",
	transition: t.transitions.create("transform", {
		duration: t.transitions.duration.shorter,
	}),
	"@media (prefers-reduced-motion: reduce)": { transition: "none" },
});

const trackSx = (t: Theme) => ({
	gridColumn: 2,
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

export function ContextCategorySummary({
	category: { name, tokens, groups },
	largest,
	expanded,
}: {
	category: ContextCategory;
	largest: number;
	expanded: boolean;
}) {
	const width = `${Math.max(1, (tokens / largest) * 100)}%`;
	return (
		<>
			{groups ? (
				<ChevronRightIcon fontSize="inherit" sx={chevronSx(expanded)} />
			) : (
				<span />
			)}
			<Typography variant="body2" noWrap>
				{name}
			</Typography>
			<ContextTokenCount tokens={tokens} />
			<Box sx={trackSx}>
				<Box sx={{ ...barSx, width }} />
			</Box>
		</>
	);
}
