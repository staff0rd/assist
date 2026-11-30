import { Box, Typography } from "@mui/material";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { refineBodySx } from "./refineBodySx";
import { RefinePushDialog } from "./RefinePushDialog";
import { refineRailSx } from "./refineRailSx";
import { RefineStoryRail } from "./RefineStoryRail";
import { RefineStoryView } from "./RefineStoryView";
import type { useRefinePane } from "./useRefinePane";

export function RefinePaneBody({
	pane,
	comments,
}: {
	pane: ReturnType<typeof useRefinePane>;
	comments: HighLevelDiffComments;
}) {
	if (!pane.story)
		return (
			<Typography sx={{ p: 2, flex: 1 }} color="text.secondary">
				No stories to refine.
			</Typography>
		);
	return (
		<Box sx={refineBodySx}>
			<Box sx={refineRailSx}>
				<RefineStoryRail
					stories={pane.stories}
					current={pane.current}
					onSelect={pane.select}
				/>
			</Box>
			<Box sx={{ overflowY: "auto", minHeight: 0 }}>
				<RefineStoryView
					key={`${pane.story.repo}#${pane.story.number}`}
					story={pane.story}
					comments={comments}
					pushing={pane.push.pushing}
					error={pane.push.error}
					onChange={pane.change}
					onVerdict={pane.verdict}
					onFix={pane.fix}
					onEdited={pane.edited}
					onPush={() => pane.push.openReview(pane.current)}
				/>
				<RefinePushDialog
					review={pane.push.review}
					target={`${pane.story.repo}#${pane.story.number}`}
					pushing={pane.push.pushing}
					onApprove={pane.push.approve}
					onCancel={pane.push.cancel}
				/>
			</Box>
		</Box>
	);
}
