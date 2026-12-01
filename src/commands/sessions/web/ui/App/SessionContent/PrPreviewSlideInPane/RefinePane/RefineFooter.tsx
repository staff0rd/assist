import { Button, Stack, Typography } from "@mui/material";
import { RefineLastEventText } from "./RefineLastEventText";
import type { RefineLastEvent } from "./useRefineEvents";

export function RefineFooter({
	tally,
	lastEvent,
	current,
	total,
	onSelect,
	onDone,
	onClose,
}: {
	tally: string;
	lastEvent: RefineLastEvent | null;
	current: number;
	total: number;
	onSelect: (index: number) => void;
	onDone: () => void;
	onClose: () => void;
}) {
	return (
		<Stack
			direction="row"
			spacing={1}
			sx={{ px: 2, py: 1.5, alignItems: "center" }}
		>
			<Stack sx={{ flex: 1, minWidth: 0 }}>
				<Typography variant="body2" sx={{ color: "text.secondary" }}>
					{tally}
				</Typography>
				<RefineLastEventText event={lastEvent} />
			</Stack>
			<Button
				variant="outlined"
				disabled={current <= 0}
				onClick={() => onSelect(current - 1)}
			>
				Previous
			</Button>
			<Button
				variant="outlined"
				disabled={current >= total - 1}
				onClick={() => onSelect(current + 1)}
			>
				Next
			</Button>
			<Button variant="outlined" onClick={onClose}>
				Close
			</Button>
			<Button variant="contained" onClick={onDone}>
				Done
			</Button>
		</Stack>
	);
}
