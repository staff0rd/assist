import Box from "@mui/material/Box";

type Props = { kind: "preview" | "limit"; limit: number };

export function PayloadMarker({ kind, limit }: Props) {
	const color = kind === "preview" ? "warning.main" : "error.main";
	const label =
		kind === "preview"
			? "Claude Code preview ends here (~2 KB) — below is only in the saved file"
			: `${limit.toLocaleString()}-char limit — below is past the hook limit`;
	const line = {
		flex: 1,
		borderTop: 1,
		borderTopStyle: kind === "preview" ? "dashed" : "solid",
		borderColor: color,
	} as const;
	return (
		<Box
			role="separator"
			aria-label={label}
			sx={{
				display: "flex",
				alignItems: "center",
				gap: 1,
				my: 1,
				color,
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
