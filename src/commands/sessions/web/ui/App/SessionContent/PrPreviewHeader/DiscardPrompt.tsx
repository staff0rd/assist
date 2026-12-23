import { Box, Button, Typography } from "@mui/material";

export function DiscardPrompt({
	unsent,
	onKeep,
	onDiscard,
}: {
	unsent: string;
	onKeep: () => void;
	onDiscard: () => void;
}) {
	return (
		<Box
			role="alert"
			sx={{
				display: "flex",
				flexWrap: "wrap",
				alignItems: "center",
				gap: 1,
				px: 2,
				py: 1,
				bgcolor: "action.hover",
				borderTop: 1,
				borderColor: "divider",
			}}
		>
			<Typography variant="body2" sx={{ flex: 1, whiteSpace: "nowrap" }}>
				Close and discard {unsent}?
			</Typography>
			<Button size="small" variant="outlined" color="inherit" onClick={onKeep}>
				Keep open
			</Button>
			<Button size="small" variant="outlined" color="error" onClick={onDiscard}>
				Discard and close
			</Button>
		</Box>
	);
}
