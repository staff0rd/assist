import { Button, Chip } from "@mui/material";
import { hasUnpushedChanges } from "./hasUnpushedChanges";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefinePushControl({
	story,
	pushing,
	onPush,
}: {
	story: RefineStoryDraft;
	pushing: boolean;
	onPush: () => void;
}) {
	if (!hasUnpushedChanges(story))
		return story.pushedHere ? (
			<Chip size="small" color="primary" label="Pushed" />
		) : (
			<Chip size="small" variant="outlined" label="Matches GitHub" />
		);
	const label =
		story.number === 0
			? "Create on GitHub"
			: story.everPushed
				? "Push changes"
				: "Push to GitHub";
	return (
		<Button
			variant="contained"
			size="small"
			disabled={pushing}
			onClick={onPush}
		>
			{pushing ? "Preparing…" : label}
		</Button>
	);
}
