import Box from "@mui/material/Box";

export function PayloadMarker({ omitted }: { omitted: number }) {
	const label = `Not loaded — the ${omitted.toLocaleString()} chars below do not fit in the session-start hooks`;
	const line = { flex: 1, borderTop: 1, borderColor: "error.main" } as const;
	return (
		<Box
			role="separator"
			aria-label={label}
			sx={{
				display: "flex",
				alignItems: "center",
				gap: 1,
				my: 1,
				color: "error.main",
				typography: "caption",
				fontWeight: 600,
				whiteSpace: "normal",
			}}
		>
			<Box component="span" sx={line} />
			{label}
			<Box component="span" sx={line} />
		</Box>
	);
}
