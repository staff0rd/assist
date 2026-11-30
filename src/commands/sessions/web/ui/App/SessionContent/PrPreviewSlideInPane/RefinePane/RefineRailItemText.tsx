import { Box, Typography } from "@mui/material";
import { railStatusText } from "./railStatusText";
import { refineMonoCaptionSx } from "./refineMonoCaptionSx";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineRailItemText({ story }: { story: RefineStoryDraft }) {
	return (
		<Box
			sx={{
				minWidth: 0,
				flex: 1,
				opacity: story.removal === "closed" ? 0.6 : 1,
			}}
		>
			<Typography
				variant="caption"
				component="span"
				sx={{ ...refineMonoCaptionSx, display: "block" }}
			>
				{railStatusText(story)}
			</Typography>
			<Typography
				variant="body2"
				sx={{ textDecoration: story.removal ? "line-through" : "none" }}
			>
				{story.title || "Untitled"}
			</Typography>
		</Box>
	);
}
