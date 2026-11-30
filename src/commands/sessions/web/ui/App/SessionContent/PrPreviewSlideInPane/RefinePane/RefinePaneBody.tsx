import { Box, Typography } from "@mui/material";
import { refineBodySx } from "./refineBodySx";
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
					pushing={pane.pushing}
					error={pane.error}
					onChange={pane.change}
					onPush={pane.push}
				/>
			</Box>
		</Box>
	);
}
