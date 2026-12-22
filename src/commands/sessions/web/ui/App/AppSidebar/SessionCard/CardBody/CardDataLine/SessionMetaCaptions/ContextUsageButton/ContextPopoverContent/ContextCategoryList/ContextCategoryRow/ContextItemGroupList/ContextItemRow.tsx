import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ContextItem } from "../../../../../../../../../../../../../../../shared/ContextBreakdown";
import { ContextTokenCount } from "../../ContextTokenCount";

const rowSx = {
	display: "flex",
	justifyContent: "space-between",
	alignItems: "baseline",
	gap: 1.5,
	py: 0.25,
} as const;

export function ContextItemRow({
	item: { name, tokens, source, path },
	muted = false,
}: {
	item: ContextItem;
	muted?: boolean;
}) {
	return (
		<Box role="listitem" sx={rowSx}>
			<Typography
				variant="body2"
				noWrap
				title={path ?? name}
				sx={{ minWidth: 0, color: muted ? "text.secondary" : "text.primary" }}
			>
				{name}
				{source && (
					<Typography
						component="span"
						variant="caption"
						sx={{ ml: 0.75, color: "text.secondary" }}
					>
						{source}
					</Typography>
				)}
			</Typography>
			<ContextTokenCount tokens={tokens} />
		</Box>
	);
}
