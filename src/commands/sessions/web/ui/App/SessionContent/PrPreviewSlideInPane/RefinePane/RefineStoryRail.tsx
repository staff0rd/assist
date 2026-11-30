import { List, ListItemButton, ListItemText } from "@mui/material";
import { RefineStatusIcon } from "./RefineStatusIcon";
import { refineStatusLabel } from "./refineStatusLabel";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

export function RefineStoryRail({
	stories,
	current,
	onSelect,
}: {
	stories: RefineStoryDraft[];
	current: number;
	onSelect: (index: number) => void;
}) {
	return (
		<List dense disablePadding aria-label="Stories">
			{stories.map((story, index) => {
				const status = refineStoryStatus(story);
				return (
					<ListItemButton
						key={`${story.repo}#${story.number}`}
						selected={index === current}
						aria-current={index === current}
						onClick={() => onSelect(index)}
						sx={{ alignItems: "flex-start", gap: 1, borderRadius: 1 }}
					>
						<RefineStatusIcon status={status} />
						<ListItemText
							primary={story.title || "Untitled"}
							secondary={`#${story.number} · ${refineStatusLabel[status]}`}
							sx={{ my: 0 }}
						/>
					</ListItemButton>
				);
			})}
		</List>
	);
}
