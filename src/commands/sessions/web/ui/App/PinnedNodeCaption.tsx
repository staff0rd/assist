import Box from "@mui/material/Box";

const captionSx = { fontSize: 12, color: "text.secondary" } as const;
const codeSx = { fontFamily: "fontFamilyMono" } as const;

export function PinnedNodeCaption() {
	return (
		<Box component="span" sx={captionSx}>
			Pinned by{" "}
			<Box component="code" sx={codeSx}>
				sessions.node
			</Box>
		</Box>
	);
}
