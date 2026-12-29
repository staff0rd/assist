import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { SessionToggle } from "../../../../sessionToggles";
import { sessionTextSize } from "../../../../sessionTextSize";

const captionSx = {
	color: "text.disabled",
	fontSize: sessionTextSize("0.65rem"),
	lineHeight: 1.4,
	whiteSpace: "nowrap",
} as const;

export function CardToggleCaptions({ toggles }: { toggles: SessionToggle[] }) {
	const captions = toggles.flatMap((t) => t.caption ?? []);
	if (captions.length === 0) return null;

	return (
		<Box sx={{ display: "flex", gap: 1, minWidth: 0 }}>
			{captions.map((caption) => (
				<Typography key={caption} sx={captionSx}>
					{caption}
				</Typography>
			))}
		</Box>
	);
}
