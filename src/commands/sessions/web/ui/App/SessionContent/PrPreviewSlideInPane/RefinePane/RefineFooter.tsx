import { Button, Stack, Typography } from "@mui/material";

export function RefineFooter({
	tally,
	current,
	total,
	onSelect,
	onDone,
}: {
	tally: string;
	current: number;
	total: number;
	onSelect: (index: number) => void;
	onDone: () => void;
}) {
	return (
		<Stack
			direction="row"
			spacing={1}
			sx={{ px: 2, py: 1.5, alignItems: "center" }}
		>
			<Typography variant="body2" sx={{ flex: 1, color: "text.secondary" }}>
				{tally}
			</Typography>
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
			<Button variant="contained" onClick={onDone}>
				Done
			</Button>
		</Stack>
	);
}
