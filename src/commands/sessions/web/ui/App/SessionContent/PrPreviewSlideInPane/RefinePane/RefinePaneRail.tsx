import { Box } from "@mui/material";
import { RefineRailActions } from "./RefineRailActions";
import { RefineRailHead } from "./RefineRailHead";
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
			<RefineRailHead
				epic={pane.epic?.number}
				unsavedOrder={structure.order.unsaved}
				busy={pane.push.pushing}
				onSaveOrder={() => void structure.order.save()}
			/>
			<RefineStoryRail
				stories={pane.stories}
				current={pane.current}
				onSelect={pane.select}
				onMove={structure.order.moveBy}
			/>
			<RefineRailActions onAddStory={structure.addStory} />
		</Box>
	);
}
