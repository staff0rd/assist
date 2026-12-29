import { Button } from "@mui/material";

export function PrPreviewRejectButtons({
	commentCount,
	onReject,
	onRequestChanges,
}: {
	commentCount: number;
	onReject: () => void;
	onRequestChanges: () => void;
}) {
	return (
		<>
			<Button color="error" variant="outlined" onClick={onReject}>
				Reject
			</Button>
			{commentCount > 0 && (
				<Button color="warning" variant="tonal" onClick={onRequestChanges}>
					Request changes ({commentCount})
				</Button>
			)}
		</>
	);
}
