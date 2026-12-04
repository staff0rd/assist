import Box from "@mui/material/Box";

function leftoverLabel(count: number): string {
	return `${count} leftover${count === 1 ? "" : "s"}`;
}

export function LeftoverChip({ leftovers }: { leftovers?: string[] }) {
	if (!leftovers?.length) return null;
	return (
		<Box
			component="span"
			sx={{ color: "warning.main", fontWeight: 500, whiteSpace: "nowrap" }}
		>
			{leftoverLabel(leftovers.length)}
		</Box>
	);
}
