import { Box, Typography } from "@mui/material";
import type { PreviewMetadata } from "../../../../../shared/SessionInfoBase";
import { BlockedIcon } from "./PreviewMetadataList/BlockedIcon";
import { PreviewMetadataValue } from "./PreviewMetadataList/PreviewMetadataValue";

const rowSx = {
	px: 2,
	pb: 2,
	display: "flex",
	flexWrap: "wrap",
	columnGap: 3,
	rowGap: 0.5,
} as const;

const iconEntrySx = { display: "flex", gap: 0.75 } as const;

export function PreviewMetadataList({ items }: { items: PreviewMetadata[] }) {
	if (items.length === 0) return null;
	return (
		<Box sx={rowSx}>
			{items.map((item) => (
				<Typography
					key={`${item.label} ${item.value}`}
					variant="body2"
					color="text.secondary"
					sx={item.icon && iconEntrySx}
				>
					{item.icon ? <BlockedIcon label={item.label} /> : `${item.label}: `}
					<PreviewMetadataValue {...item} />
				</Typography>
			))}
		</Box>
	);
}
