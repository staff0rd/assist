import { Box, Link } from "@mui/material";
import type { PreviewMetadata } from "../../../../../../shared/SessionInfoBase";

const struckSx = { textDecoration: "line-through" } as const;

export function PreviewMetadataValue({ value, url, struck }: PreviewMetadata) {
	const strike = struck ? struckSx : undefined;
	if (!url)
		return (
			<Box component="span" sx={{ color: "text.primary", ...strike }}>
				{value}
			</Box>
		);
	return (
		<Link href={url} target="_blank" rel="noopener noreferrer" sx={strike}>
			{value}
		</Link>
	);
}
