import { Box, Typography } from "@mui/material";
import { refineBodySx } from "./refineBodySx";
import { RefinePushDialog } from "./RefinePushDialog";
import { refineRailSx } from "./refineRailSx";
import { RefineStoryRail } from "./RefineStoryRail";
import { RefineStoryView } from "./RefineStoryView";
import type { useRefinePane } from "./useRefinePane";

export function RefinePaneBody({
	pane,
}: {
	pane: ReturnType<typeof useRefinePane>;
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
					story={pane.story}
					pushing={pane.push.pushing}
					error={pane.push.error}
					onChange={pane.change}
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
