import { List } from "@mui/material";
import { RefineRailItem } from "./RefineRailItem";
import type { RefineStoryDraft } from "./RefineStoryDraft";

function positions(stories: RefineStoryDraft[]): number[] {
	let next = 0;
	return stories.map((story) => (story.removal === "closed" ? 0 : (next += 1)));
}

export function RefineStoryRail({
	stories,
	current,
	onSelect,
	onMove,
}: {
	stories: RefineStoryDraft[];
	current: number;
	onSelect: (index: number) => void;
	onMove: (index: number, offset: -1 | 1) => void;
}) {
	const numbers = positions(stories);
	return (
		<List dense disablePadding aria-label="Stories">
			{stories.map((story, index) => (
				<RefineRailItem
					key={story.id}
					story={story}
					position={numbers[index]}
					selected={index === current}
					first={index === 0}
					last={index === stories.length - 1}
					onSelect={() => onSelect(index)}
					onMove={(offset) => onMove(index, offset)}
				/>
			))}
		</List>
	);
}
