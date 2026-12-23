import Box from "@mui/material/Box";
import type { PrPreview } from "../../../../../../../../shared/SessionInfoBase";
import { closedPreviewDetails } from "../../../../closedPreviewDetails";
import { PrPreviewSlideInPane } from "../../../../PrPreviewSlideInPane";
import { PreviewTabs } from "../../PreviewTabs";
import type { PrPreviewSlideInProps } from "./PrPreviewSlideInProps";

const columnSx = {
	flex: 1,
	minWidth: 0,
	display: "flex",
	flexDirection: "column",
} as const;

type TabbedPreviewPaneProps = Pick<
	PrPreviewSlideInProps,
	"tabs" | "session" | "sessionId" | "cwd" | "sendInput" | "onDecision"
> & { preview: PrPreview };

export function TabbedPreviewPane({
	preview,
	tabs,
	onDecision,
	...pane
}: TabbedPreviewPaneProps) {
	return (
		<Box sx={columnSx}>
			{tabs && (
				<PreviewTabs
					{...tabs}
					onClose={(requestId) =>
						onDecision(requestId, "reject", closedPreviewDetails())
					}
				/>
			)}
			<Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
				<PrPreviewSlideInPane
					key={preview.requestId}
					preview={preview}
					{...pane}
					onDecision={(decision, details) =>
						onDecision(preview.requestId, decision, details)
					}
				/>
			</Box>
		</Box>
	);
}
