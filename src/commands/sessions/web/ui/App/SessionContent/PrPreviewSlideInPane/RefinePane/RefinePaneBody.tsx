import { Box, Typography } from "@mui/material";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { refineBodySx } from "./refineBodySx";
import { RefinePaneRail } from "./RefinePaneRail";
import { RefinePushView } from "./RefinePushView";
import { RefineStoryView } from "./RefineStoryView";
import { storyActionsFor } from "./storyActionsFor";
import type { useRefinePane } from "./useRefinePane";

export function RefinePaneBody({
	pane,
	comments,
}: {
	pane: ReturnType<typeof useRefinePane>;
	comments: HighLevelDiffComments;
}) {
	const { story, push } = pane;
	const reviewing = push.review?.index === pane.current ? push.review : null;
	if (!story)
		return (
			<Typography sx={{ p: 2, flex: 1 }} color="text.secondary">
				No stories to refine.
			</Typography>
		);
	return (
		<Box sx={refineBodySx}>
			<RefinePaneRail pane={pane} />
			<Box sx={{ overflowY: "auto", minHeight: 0 }}>
				{reviewing ? (
					<RefinePushView
						review={reviewing}
						story={story}
						pushing={push.pushing}
						error={push.error}
						comments={comments}
						onApprove={push.approve}
						onCancel={push.cancel}
					/>
				) : (
					<RefineStoryView
						key={story.id}
						story={story}
						comments={comments}
						pushing={push.pushing}
						error={push.error}
						actions={storyActionsFor(story, pane.stories, pane.structure)}
						onChange={pane.change}
						onVerdict={pane.verdict}
						onFix={pane.fix}
						onEdited={pane.edited}
						onPush={() => push.openReview(pane.current)}
					/>
				)}
			</Box>
		</Box>
	);
}
