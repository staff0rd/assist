import { Box, Typography } from "@mui/material";
import { itemPrediction } from "../../../itemPrediction";
import type { BacklogComment } from "../types";
import { itemSectionAnchor } from "./itemSectionAnchor";
import { sectionHeadingSx } from "./sectionHeadingSx";
import { sessionTextSize } from "../../../../sessions/web/ui/App/sessionTextSize";

export function ItemPrediction({ comments }: { comments?: BacklogComment[] }) {
	const prediction = itemPrediction(comments);
	if (!prediction) return null;
	return (
		<Box {...itemSectionAnchor("prediction")}>
			<Typography variant="overline" sx={sectionHeadingSx}>
				{prediction.label}
			</Typography>
			<Typography sx={{ maxWidth: "68ch", fontSize: sessionTextSize(14) }}>
				{prediction.text}
			</Typography>
		</Box>
	);
}
