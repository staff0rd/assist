import Box from "@mui/material/Box";

export function PreviewTabDot({ color }: { color: string }) {
	return (
		<Box
			component="span"
			aria-hidden
			sx={{
				flexShrink: 0,
				width: (t) => t.spacing(1),
				height: (t) => t.spacing(1),
				borderRadius: "50%",
				bgcolor: color === "default" ? "text.secondary" : `${color}.main`,
			}}
		/>
	);
}
