import {
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogContentText,
	DialogTitle,
} from "@mui/material";
import { RefineDiffLines } from "./RefineDiffLines";
import type { RefinePushReview } from "./RefinePushReview";

export function RefinePushDialog({
	review,
	target,
	pushing,
	onApprove,
	onCancel,
}: {
	review: RefinePushReview | null;
	target: string;
	pushing: boolean;
	onApprove: () => void;
	onCancel: () => void;
}) {
	const changed = review?.status === "changed";
	const title = review?.status === "ready" ? review.title : undefined;
	return (
		<Dialog open={review !== null} onClose={onCancel} maxWidth="md" fullWidth>
			<DialogTitle>
				{changed ? `${target} changed on GitHub` : `Push ${target} to GitHub`}
			</DialogTitle>
			<DialogContent>
				<DialogContentText sx={{ mb: 1.5 }}>
					{changed
						? "The body changed on GitHub after the pane opened, so nothing was pushed. This is what changed; reopen the pane to refine from the current body."
						: "Only this change is written to the issue body. Everything else stays as it is on GitHub."}
				</DialogContentText>
				{title && (
					<DialogContentText sx={{ mb: 1.5 }}>
						{`Title: ${title.from} → ${title.to}`}
					</DialogContentText>
				)}
				{review && <RefineDiffLines diff={review.diff} />}
			</DialogContent>
			<DialogActions>
				<Button onClick={onCancel}>{changed ? "Close" : "Cancel"}</Button>
				{!changed && (
					<Button variant="contained" disabled={pushing} onClick={onApprove}>
						{pushing ? "Pushing…" : "Approve push"}
					</Button>
				)}
			</DialogActions>
		</Dialog>
	);
}
