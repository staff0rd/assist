import { Box, Button, Typography } from "@mui/material";

export function RefineRailHead({
	epic,
	unsavedOrder,
	busy,
	onSaveOrder,
}: {
	epic: number | undefined;
	unsavedOrder: boolean;
	busy: boolean;
	onSaveOrder: () => void;
}) {
	return (
		<Box
			sx={{
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 1,
				minHeight: 28,
				pl: 1,
				pb: 0.5,
			}}
		>
			<Typography variant="overline" sx={{ color: "text.secondary" }}>
				{epic ? `Order on epic #${epic}` : "Stories"}
			</Typography>
			{unsavedOrder && (
				<Button
					size="small"
					variant="contained"
					disabled={busy}
					onClick={onSaveOrder}
					data-preview-skip
				>
					Save order
				</Button>
			)}
		</Box>
	);
}
