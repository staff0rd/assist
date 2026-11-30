import { Box, Typography } from "@mui/material";
import { RefineEditToggle } from "./RefineEditToggle";
import { refineMonoCaptionSx } from "./refineMonoCaptionSx";
import { RefinePushControl } from "./RefinePushControl";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

export function RefineStoryHeader({
	story,
	editing,
	pushing,
	onToggleEdit,
	onPush,
}: {
	story: RefineStoryDraft;
	editing: boolean;
	pushing: boolean;
	onToggleEdit: () => void;
	onPush: () => void;
}) {
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
			<Typography variant="caption" sx={{ ...refineMonoCaptionSx, flex: 1 }}>
				{`${story.repo}#${story.number}`}
			</Typography>
			<RefineEditToggle editing={editing} onToggle={onToggleEdit} />
			{!editing && (
				<RefinePushControl
					status={refineStoryStatus(story)}
					everPushed={story.everPushed}
					pushing={pushing}
					onPush={onPush}
				/>
			)}
		</Box>
	);
}
