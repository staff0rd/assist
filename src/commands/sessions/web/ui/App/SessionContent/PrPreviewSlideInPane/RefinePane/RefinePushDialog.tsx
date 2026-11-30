import {
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogContentText,
	DialogTitle,
} from "@mui/material";
import { pushDialogText } from "./pushDialogText";
import { RefineDiffLines } from "./RefineDiffLines";
import type { RefinePushReview } from "./RefinePushReview";

function titleChange(review: RefinePushReview | null): string | undefined {
	const title = review?.status === "ready" ? review.title : undefined;
	if (!title) return undefined;
	return title.from
		? `Title: ${title.from} → ${title.to}`
		: `Title: ${title.to}`;
}

export function RefinePushDialog({
	review,
	target,
	isNew,
	pushing,
	onApprove,
	onCancel,
}: {
	review: RefinePushReview | null;
	target: string;
	isNew: boolean;
	pushing: boolean;
	onApprove: () => void;
	onCancel: () => void;
}) {
	const text = pushDialogText(review, target, isNew);
	const title = titleChange(review);
	return (
		<Dialog open={review !== null} onClose={onCancel} maxWidth="md" fullWidth>
			<DialogTitle>{text.heading}</DialogTitle>
			<DialogContent>
				<DialogContentText sx={{ mb: 1.5 }}>
					{text.explanation}
				</DialogContentText>
				{title && (
					<DialogContentText sx={{ mb: 1.5 }}>{title}</DialogContentText>
				)}
				{review && <RefineDiffLines diff={review.diff} />}
			</DialogContent>
			<DialogActions>
				<Button onClick={onCancel}>{text.approve ? "Cancel" : "Close"}</Button>
				{text.approve && (
					<Button variant="contained" disabled={pushing} onClick={onApprove}>
						{pushing ? "Writing…" : text.approve}
					</Button>
				)}
			</DialogActions>
		</Dialog>
	);
}
