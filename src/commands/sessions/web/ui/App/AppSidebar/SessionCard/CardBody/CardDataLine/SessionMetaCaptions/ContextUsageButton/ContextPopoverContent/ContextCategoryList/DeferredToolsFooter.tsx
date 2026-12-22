import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { ContextTokenCount } from "./ContextTokenCount";

const footerSx = {
	display: "flex",
	justifyContent: "space-between",
	gap: 1.5,
	px: 2,
	py: 1.5,
	borderTop: 1,
	borderColor: "divider",
	color: "text.secondary",
} as const;

export function DeferredToolsFooter({ tokens }: { tokens: number }) {
	return (
		<Box sx={footerSx}>
			<Typography variant="caption">
				Deferred tools, outside the window until used
			</Typography>
			<ContextTokenCount tokens={tokens} />
		</Box>
	);
}
