import { Alert, Button } from "@mui/material";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineRemoval({
	story,
	busy,
	onClose,
	onKeep,
}: {
	story: RefineStoryDraft;
	busy: boolean;
	onClose: () => void;
	onKeep: () => void;
}) {
	if (story.removal === "closed")
		return (
			<Alert severity="info" data-preview-skip>
				{`Closed #${story.number} as not planned and took it off the epic.`}
			</Alert>
		);
	if (story.removal !== "to-close") return null;
	return (
		<Alert
			severity="warning"
			data-preview-skip
			action={
				<>
					<Button color="inherit" size="small" onClick={onKeep}>
						Keep
					</Button>
					<Button
						color="inherit"
						size="small"
						variant="outlined"
						disabled={busy}
						onClick={onClose}
					>
						{busy ? "Closing…" : `Close #${story.number}`}
					</Button>
				</>
			}
		>
			Marked to close as not planned. Close takes it off the epic and closes it
			on GitHub.
		</Alert>
	);
}
