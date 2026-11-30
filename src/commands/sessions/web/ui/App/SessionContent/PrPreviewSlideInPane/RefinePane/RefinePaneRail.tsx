import { Box } from "@mui/material";
import { RefineRailActions } from "./RefineRailActions";
import { refineRailSx } from "./refineRailSx";
import { RefineStoryRail } from "./RefineStoryRail";
import type { useRefinePane } from "./useRefinePane";

export function RefinePaneRail({
	pane,
}: {
	pane: ReturnType<typeof useRefinePane>;
}) {
	const { structure } = pane;
	return (
		<Box sx={refineRailSx}>
			<RefineStoryRail
				stories={pane.stories}
				current={pane.current}
				onSelect={pane.select}
				onMove={structure.order.moveBy}
			/>
			<RefineRailActions
				unsavedOrder={structure.order.unsaved}
				busy={pane.push.pushing}
				onAddStory={structure.addStory}
				onSaveOrder={() => void structure.order.save()}
			/>
		</Box>
	);
}
