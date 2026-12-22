import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import type { Theme } from "@mui/material/styles";
import type { ContextBreakdown } from "../../../../../../../../../../../../shared/ContextBreakdown";
import { ContextCategoryRow } from "./ContextCategoryList/ContextCategoryRow";

const listSx = (t: Theme) => ({
	borderTop: 1,
	borderColor: "divider",
	p: 1,
	maxHeight: t.tokens.density.contextPopover.listMaxHeight,
	overflowY: "auto",
});

const footerSx = {
	display: "flex",
	justifyContent: "space-between",
	gap: 1.5,
	px: 2,
	py: 1.5,
	borderTop: 1,
	borderColor: "divider",
	color: "text.secondary",
} as const;

export function ContextCategoryList({
	breakdown,
}: {
	breakdown: ContextBreakdown | undefined;
}) {
	if (!breakdown)
		return (
			<Box sx={listSx} role="status" aria-label="Loading breakdown">
				{Array.from({ length: 6 }, (_, index) => (
					<Skeleton key={index} variant="rounded" height={28} sx={{ m: 1 }} />
				))}
			</Box>
		);

	const { categories, deferredTokens } = breakdown;
	return (
		<>
			<Box sx={listSx} role="list" tabIndex={0} aria-label="Usage by category">
				{categories.map((category) => (
					<ContextCategoryRow
						key={category.id ?? category.name}
						category={category}
						largest={categories[0].tokens}
					/>
				))}
			</Box>
			{deferredTokens > 0 && (
				<Box sx={footerSx}>
					<Typography variant="caption">
						Deferred tools, outside the window until used
					</Typography>
					<Typography variant="caption" sx={{ fontFamily: "fontFamilyMono" }}>
						{deferredTokens.toLocaleString("en")}
					</Typography>
				</Box>
			)}
		</>
	);
}
