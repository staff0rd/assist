import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type { ContextCategory } from "../../../../../../../../../../../../../shared/ContextBreakdown";
import { ContextCategorySummary } from "./ContextCategoryRow/ContextCategorySummary";
import { ContextItemGroupList } from "./ContextCategoryRow/ContextItemGroupList";

const rowSx = {
	display: "grid",
	gridTemplateColumns: "16px minmax(0, 1fr) auto",
	columnGap: 1,
	alignItems: "center",
	width: "100%",
	px: 1,
	py: 0.75,
	borderRadius: 1,
	textAlign: "left",
} as const;

const buttonSx = {
	...rowSx,
	"&:hover, &.Mui-focusVisible": { bgcolor: "action.hover" },
} as const;

export function ContextCategoryRow({
	category,
	largest,
	expanded,
	onToggle,
}: {
	category: ContextCategory;
	largest: number;
	expanded: boolean;
	onToggle: () => void;
}) {
	const { name, groups } = category;
	const summary = (
		<ContextCategorySummary
			category={category}
			largest={largest}
			expanded={expanded}
		/>
	);
	if (!groups)
		return (
			<Box role="listitem" sx={rowSx}>
				{summary}
			</Box>
		);
	return (
		<Box role="listitem">
			<ButtonBase sx={buttonSx} aria-expanded={expanded} onClick={onToggle}>
				{summary}
			</ButtonBase>
			{expanded && (
				<Box sx={{ pl: 4, pr: 1, pt: 0.5, pb: 1.5 }}>
					{groups.map((group) => (
						<ContextItemGroupList
							key={group.title ?? name}
							category={name}
							group={group}
						/>
					))}
				</Box>
			)}
		</Box>
	);
}
