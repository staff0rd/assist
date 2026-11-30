import { ListItem, ListItemButton, ListItemText } from "@mui/material";
import { railStatusText } from "./railStatusText";
import { RefineRailArrows } from "./RefineRailArrows";
import { RefineStatusIcon } from "./RefineStatusIcon";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";
import { storyLabel } from "./storyLabel";

export function RefineRailItem({
	story,
	selected,
	first,
	last,
	onSelect,
	onMove,
}: {
	story: RefineStoryDraft;
	selected: boolean;
	first: boolean;
	last: boolean;
	onSelect: () => void;
	onMove: (offset: -1 | 1) => void;
}) {
	const closed = story.removal === "closed";
	return (
		<ListItem
			disablePadding
			secondaryAction={
				<RefineRailArrows
					label={storyLabel(story)}
					first={first}
					last={last}
					onMove={onMove}
				/>
			}
		>
			<ListItemButton
				selected={selected}
				aria-current={selected}
				onClick={onSelect}
				sx={{
					alignItems: "flex-start",
					gap: 1,
					borderRadius: 1,
					opacity: closed ? 0.6 : 1,
				}}
			>
				<RefineStatusIcon status={refineStoryStatus(story)} />
				<ListItemText
					primary={story.title || "Untitled"}
					secondary={railStatusText(story)}
					sx={{ my: 0, textDecoration: closed ? "line-through" : "none" }}
				/>
			</ListItemButton>
		</ListItem>
	);
}
