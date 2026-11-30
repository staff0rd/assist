import { ListItem, ListItemButton, Typography } from "@mui/material";
import { RefineRailArrows } from "./RefineRailArrows";
import { RefineRailItemText } from "./RefineRailItemText";
import { refineMonoCaptionSx } from "./refineMonoCaptionSx";
import { refineRailItemSx } from "./refineRailItemSx";
import { RefineStatusIcon } from "./RefineStatusIcon";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";
import { storyLabel } from "./storyLabel";

export function RefineRailItem({
	story,
	position,
	selected,
	first,
	last,
	onSelect,
	onMove,
}: {
	story: RefineStoryDraft;
	position: number;
	selected: boolean;
	first: boolean;
	last: boolean;
	onSelect: () => void;
	onMove: (offset: -1 | 1) => void;
}) {
	const closed = story.removal === "closed";
	return (
		<ListItem disablePadding sx={refineRailItemSx}>
			<ListItemButton
				selected={selected}
				aria-current={selected}
				onClick={onSelect}
				sx={{ alignItems: "flex-start", gap: 1, borderRadius: 1, py: 0.75 }}
			>
				<Typography
					variant="caption"
					sx={{ ...refineMonoCaptionSx, minWidth: 14, textAlign: "right" }}
				>
					{closed ? "–" : position}
				</Typography>
				<RefineStatusIcon status={refineStoryStatus(story)} />
				<RefineRailItemText story={story} />
			</ListItemButton>
			<RefineRailArrows
				label={storyLabel(story)}
				first={first}
				last={last}
				onMove={onMove}
			/>
		</ListItem>
	);
}
