import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { PreviewTabLabel } from "./PreviewTabs/PreviewTabLabel";
import type { PreviewTabMarker } from "./PreviewTabs/previewTabMarkers";

export type PreviewTabsProps = {
	previews: PrPreview[];
	selectedId: string | undefined;
	onSelect: (requestId: string) => void;
	markerOf: (preview: PrPreview) => PreviewTabMarker | undefined;
};

export function PreviewTabs({
	previews,
	selectedId,
	onSelect,
	markerOf,
	onClose,
}: PreviewTabsProps & { onClose: (requestId: string) => void }) {
	return (
		<Tabs
			value={selectedId ?? false}
			onChange={(_, requestId: string) => onSelect(requestId)}
			variant="scrollable"
			scrollButtons={false}
			aria-label="Open previews"
			sx={{
				flexShrink: 0,
				borderBottom: 1,
				borderLeft: 1,
				borderColor: "divider",
				bgcolor: "background.paper",
			}}
		>
			{previews.map((preview) => (
				<Tab
					key={preview.requestId}
					value={preview.requestId}
					label={
						<PreviewTabLabel
							preview={preview}
							marker={markerOf(preview)}
							onClose={
								preview.kind === "show"
									? () => onClose(preview.requestId)
									: undefined
							}
						/>
					}
					sx={{
						textTransform: "none",
						flexShrink: 1,
						minWidth: "14ch",
						maxWidth: "40ch",
					}}
				/>
			))}
		</Tabs>
	);
}
