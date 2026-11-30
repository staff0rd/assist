import AddIcon from "@mui/icons-material/Add";
import { Button, Stack } from "@mui/material";

export function RefineRailActions({
	unsavedOrder,
	busy,
	onAddStory,
	onSaveOrder,
}: {
	unsavedOrder: boolean;
	busy: boolean;
	onAddStory: () => void;
	onSaveOrder: () => void;
}) {
	return (
		<Stack direction="row" spacing={1} sx={{ mt: 1, px: 1 }} data-preview-skip>
			<Button size="small" startIcon={<AddIcon />} onClick={onAddStory}>
				Add story
			</Button>
			{unsavedOrder && (
				<Button
					size="small"
					variant="contained"
					disabled={busy}
					onClick={onSaveOrder}
				>
					Save order
				</Button>
			)}
		</Stack>
	);
}
