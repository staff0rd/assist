import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { PreviewTabLabel } from "./PreviewTabs/PreviewTabLabel";

export type PreviewTabsProps = {
	previews: PrPreview[];
	selectedId: string | undefined;
	onSelect: (requestId: string) => void;
};

export function PreviewTabs({
	previews,
	selectedId,
	onSelect,
}: PreviewTabsProps) {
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
					label={<PreviewTabLabel preview={preview} />}
					sx={{ textTransform: "none", minWidth: 0, maxWidth: "40ch" }}
				/>
			))}
		</Tabs>
	);
}
