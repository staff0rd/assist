import { Box } from "@mui/material";

const scriptSx = {
	m: 0,
	flex: "0 1 auto",
	minHeight: 120,
	overflow: "auto",
	px: 1.5,
	py: 1.25,
	border: 1,
	borderColor: "divider",
	borderRadius: 1,
	bgcolor: "background.default",
	typography: "body2",
	fontFamily: "fontFamilyMono",
	whiteSpace: "pre-wrap",
	overflowWrap: "anywhere",
} as const;

export function BrowserRequestScript({ script }: { script: string }) {
	return (
		<Box
			component="pre"
			role="region"
			aria-label="Script"
			tabIndex={0}
			sx={scriptSx}
		>
			{script}
		</Box>
	);
}
