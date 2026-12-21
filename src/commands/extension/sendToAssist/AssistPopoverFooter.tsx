import { Typography } from "@mui/material";

export function AssistPopoverFooter({
	error,
	busy,
	busyText = "Sending…",
	hint = "Shift+Enter for a new line · Esc to close",
}: {
	error?: string;
	busy: boolean;
	busyText?: string;
	hint?: string;
}) {
	return (
		<>
			{error && (
				<Typography
					role="alert"
					variant="caption"
					color="error"
					sx={{ display: "block", mt: 0.5 }}
				>
					Not sent: {error}
				</Typography>
			)}
			<Typography
				variant="caption"
				color="text.secondary"
				sx={{ display: "block", mt: 0.5 }}
			>
				{busy ? busyText : `Enter to ${error ? "retry" : "send"} · ${hint}`}
			</Typography>
		</>
	);
}
