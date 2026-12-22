import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type { Theme } from "@mui/material/styles";
import type { ContextBreakdown } from "../../../../../../../../../../../../shared/ContextBreakdown";
import { ContextCategoryRow } from "./ContextCategoryList/ContextCategoryRow";
import { DeferredToolsFooter } from "./ContextCategoryList/DeferredToolsFooter";
import { useExpandedCategories } from "./ContextCategoryList/useExpandedCategories";

const listSx = (t: Theme) => ({
	borderTop: 1,
	borderColor: "divider",
	p: 1,
	maxHeight: t.tokens.density.contextPopover.listMaxHeight,
	overflowY: "auto",
});

export function ContextCategoryList({
	breakdown,
}: {
	breakdown: ContextBreakdown | undefined;
}) {
	const { expanded, toggle } = useExpandedCategories();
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
				{categories.map((category) => {
					const key = category.id ?? category.name;
					return (
						<ContextCategoryRow
							key={key}
							category={category}
							largest={categories[0].tokens}
							expanded={expanded.has(key)}
							onToggle={() => toggle(key)}
						/>
					);
				})}
			</Box>
			{deferredTokens > 0 && <DeferredToolsFooter tokens={deferredTokens} />}
		</>
	);
}
