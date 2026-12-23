import { Box, Link } from "@mui/material";
import type { PreviewMetadata } from "../../../../../../shared/SessionInfoBase";

export function PreviewMetadataValue({ value, url }: PreviewMetadata) {
	if (!url)
		return (
			<Box component="span" sx={{ color: "text.primary" }}>
				{value}
			</Box>
		);
	return (
		<Link href={url} target="_blank" rel="noopener noreferrer">
			{value}
		</Link>
	);
}
