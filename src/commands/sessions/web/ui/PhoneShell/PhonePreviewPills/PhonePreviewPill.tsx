import ButtonBase from "@mui/material/ButtonBase";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { PreviewTabLabel } from "../../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs/PreviewTabLabel";
import type { PreviewTabMarker } from "../../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs/previewTabMarkers";

const pillSx = (selected: boolean) =>
	({
		flexShrink: 0,
		maxWidth: "70vw",
		minHeight: 32,
		px: 1.5,
		borderRadius: 999,
		border: 1,
		borderColor: selected ? "primary.main" : "divider",
		bgcolor: selected ? "action.selected" : "background.paper",
		fontSize: 13,
	}) as const;

export function PhonePreviewPill({
	preview,
	selected,
	marker,
	onSelect,
	onClose,
}: {
	preview: PrPreview;
	selected: boolean;
	marker: PreviewTabMarker | undefined;
	onSelect: () => void;
	onClose: (() => void) | undefined;
}) {
	return (
		<ButtonBase
			role="tab"
			aria-selected={selected}
			onClick={onSelect}
			sx={pillSx(selected)}
		>
			<PreviewTabLabel preview={preview} marker={marker} onClose={onClose} />
		</ButtonBase>
	);
}
