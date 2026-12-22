import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ContextItemGroup } from "../../../../../../../../../../../../../../shared/ContextBreakdown";
import { ContextItemRow } from "./ContextItemGroupList/ContextItemRow";

const visibleItems = 8;

export function ContextItemGroupList({
	category,
	group: { title, items },
}: {
	category: string;
	group: ContextItemGroup;
}) {
	const rest = items.slice(visibleItems);
	return (
		<>
			{title && (
				<Typography
					component="h3"
					variant="caption"
					sx={{
						display: "block",
						mt: 1,
						mb: 0.5,
						fontWeight: 500,
						color: "text.secondary",
					}}
				>
					{title}
				</Typography>
			)}
			<Box role="list" aria-label={title ?? category}>
				{items.slice(0, visibleItems).map((item, index) => (
					<ContextItemRow key={index} item={item} />
				))}
				{rest.length > 0 && (
					<ContextItemRow
						muted
						item={{
							name: `${rest.length} more`,
							tokens: rest.reduce((sum, item) => sum + item.tokens, 0),
						}}
					/>
				)}
			</Box>
		</>
	);
}
