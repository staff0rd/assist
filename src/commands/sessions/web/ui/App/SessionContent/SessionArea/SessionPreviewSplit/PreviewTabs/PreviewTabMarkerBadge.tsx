import Box from "@mui/material/Box";
import type { PreviewTabMarker } from "./previewTabMarkers";

export function PreviewTabMarkerBadge({
	marker,
}: {
	marker: PreviewTabMarker | undefined;
}) {
	if (marker === "revised")
		return (
			<Box
				component="span"
				sx={{ flexShrink: 0, fontStyle: "italic", color: "info.main" }}
			>
				Revised
			</Box>
		);
	if (marker === "unseen")
		return (
			<Box
				component="span"
				role="img"
				aria-label="Unseen"
				sx={{
					flexShrink: 0,
					width: (t) => t.spacing(0.75),
					height: (t) => t.spacing(0.75),
					borderRadius: "50%",
					bgcolor: "primary.main",
				}}
			/>
		);
	return null;
}
