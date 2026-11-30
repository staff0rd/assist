import { Box, Button, Typography } from "@mui/material";
import { RefineEditToggle } from "./RefineEditToggle";
import { refineMonoCaptionSx } from "./refineMonoCaptionSx";
import { RefinePushControl } from "./RefinePushControl";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineStoryHeader({
	story,
	editing,
	pushing,
	onToggleEdit,
	onPush,
	onRemove,
}: {
	story: RefineStoryDraft;
	editing: boolean;
	pushing: boolean;
	onToggleEdit: () => void;
	onPush: () => void;
	onRemove: () => void;
}) {
	const ref =
		story.number > 0
			? `${story.repo}#${story.number}`
			: `New story in ${story.repo}`;
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
			<Typography variant="caption" sx={{ ...refineMonoCaptionSx, flex: 1 }}>
				{ref}
			</Typography>
			{story.removal !== "closed" && (
				<RefineEditToggle editing={editing} onToggle={onToggleEdit} />
			)}
			{!editing && !story.removal && (
				<>
					<Button size="small" color="error" onClick={onRemove}>
						Remove story
					</Button>
					<RefinePushControl story={story} pushing={pushing} onPush={onPush} />
				</>
			)}
		</Box>
	);
}
