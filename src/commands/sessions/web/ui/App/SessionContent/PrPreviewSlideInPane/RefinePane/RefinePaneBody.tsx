import { Box, Typography } from "@mui/material";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { pushTargetLabel } from "./pushTargetLabel";
import { refineBodySx } from "./refineBodySx";
import { RefinePaneRail } from "./RefinePaneRail";
import { RefinePushDialog } from "./RefinePushDialog";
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
				<RefinePushDialog
					review={push.review}
					target={pushTargetLabel(story)}
					isNew={story.number === 0}
					pushing={push.pushing}
					onApprove={push.approve}
					onCancel={push.cancel}
				/>
			</Box>
		</Box>
	);
}
