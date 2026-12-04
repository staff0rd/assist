import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { Theme } from "@mui/material/styles";
import { rewindPrompt } from "./rewindPrompt";

const stripSx = {
	display: "flex",
	flexWrap: "wrap",
	alignItems: "center",
	gap: 1,
	mt: 1,
	px: 1.25,
	py: 1,
	borderRadius: 1,
	bgcolor: (t: Theme) => t.tokens.color.wash.error,
	typography: "body2",
} as const;

export function RewindConfirmStrip({
	later,
	busy,
	error,
	onCancel,
	onConfirm,
}: {
	later: number;
	busy: boolean;
	error?: string;
	onCancel: () => void;
	onConfirm: () => void;
}) {
	return (
		<Box role="group" aria-label="Confirm delete" sx={stripSx}>
			<Box component="span" sx={{ flex: "1 1 220px", minWidth: 0 }}>
				{error ? `Couldn't delete: ${error}` : rewindPrompt(later)}
			</Box>
			<Button size="small" variant="outlined" onClick={onCancel}>
				Cancel
			</Button>
			<Button
				size="small"
				variant="contained"
				color="error"
				autoFocus
				disabled={busy}
				onClick={onConfirm}
			>
				{busy ? "Deleting…" : "Delete"}
			</Button>
		</Box>
	);
}
