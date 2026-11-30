import { Box, Typography } from "@mui/material";
import { criterionTexts } from "./criterionTexts";
import { refineMonoCaptionSx } from "./refineMonoCaptionSx";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineCriteriaHeading({ story }: { story: RefineStoryDraft }) {
	const texts = criterionTexts(story);
	const done = texts.filter((text) => story.verdicts[text] === "ok").length;
	return (
		<Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
			<Typography variant="overline" sx={{ flex: 1, color: "text.secondary" }}>
				Acceptance criteria
			</Typography>
			<Typography variant="caption" sx={refineMonoCaptionSx} data-preview-skip>
				{`${done}/${texts.length} to standard`}
			</Typography>
		</Box>
	);
}
