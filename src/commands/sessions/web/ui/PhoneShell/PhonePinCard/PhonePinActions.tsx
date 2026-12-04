import Button from "@mui/material/Button";

const buttonSx = { borderRadius: "12px", fontSize: 17 } as const;

export function PhonePinActions({
	busy,
	onApprove,
	onDismiss,
}: {
	busy: boolean;
	onApprove: () => void;
	onDismiss: () => void;
}) {
	return (
		<>
			<Button
				variant="contained"
				color="warning"
				disableElevation
				sx={buttonSx}
				disabled={busy}
				onClick={onApprove}
			>
				Approve
			</Button>
			<Button
				variant="text"
				sx={{ ...buttonSx, color: "text.secondary" }}
				disabled={busy}
				onClick={onDismiss}
			>
				Dismiss
			</Button>
		</>
	);
}
