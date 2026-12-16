import Box from "@mui/material/Box";
import type { PreviewTabsProps } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs";
import { PhonePreviewPill } from "./PhonePreviewPills/PhonePreviewPill";

const rowSx = {
	flex: "none",
	display: "flex",
	alignItems: "center",
	gap: 1,
	px: 2,
	py: 1,
	overflowX: "auto",
	scrollbarWidth: "none",
	"&::-webkit-scrollbar": { display: "none" },
	borderBottom: 1,
	borderColor: "divider",
} as const;

const countSx = {
	flexShrink: 0,
	fontSize: 12,
	fontWeight: 600,
	color: "text.secondary",
	whiteSpace: "nowrap",
} as const;

export function PhonePreviewPills({
	previews,
	selectedId,
	onSelect,
	markerOf,
	onClose,
}: PreviewTabsProps & { onClose: (requestId: string) => void }) {
	return (
		<Box role="tablist" aria-label="Open previews" sx={rowSx}>
			<Box component="span" sx={countSx}>
				{previews.length} open
			</Box>
			{previews.map((preview) => (
				<PhonePreviewPill
					key={preview.requestId}
					preview={preview}
					selected={preview.requestId === selectedId}
					marker={markerOf(preview)}
					onSelect={() => onSelect(preview.requestId)}
					onClose={
						preview.kind === "show"
							? () => onClose(preview.requestId)
							: undefined
					}
				/>
			))}
		</Box>
	);
}
