import { Button, Stack, Typography } from "@mui/material";

export function RefineAppliedFixNote({
	label,
	original,
	onUndo,
}: {
	label: string;
	original?: string;
	onUndo: () => void;
}) {
	return (
		<Stack
			direction="row"
			spacing={1}
			sx={{ gridColumn: "2 / -1", alignItems: "baseline", flexWrap: "wrap" }}
		>
			{original && (
				<Typography
					variant="body2"
					color="text.secondary"
					sx={{ textDecoration: "line-through" }}
				>
					{original}
				</Typography>
			)}
			<Typography variant="caption" color="info.main">
				{`Suggested fix: ${label}`}
			</Typography>
			<Button
				size="small"
				data-preview-skip
				aria-label={`Undo ${label}`}
				onClick={onUndo}
				sx={{ minWidth: 0, py: 0 }}
			>
				Undo
			</Button>
		</Stack>
	);
}
