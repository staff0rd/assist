import { Box } from "@mui/material";
import { CommentSentSnackbar } from "../../CommentSentSnackbar";
import { PrPreviewContent } from "./PrPreviewPane/PrPreviewContent";
import { PrPreviewFooter } from "./PrPreviewPane/PrPreviewFooter";
import { PrPreviewHeader } from "../PrPreviewHeader";
import type { PrPreviewPaneProps } from "./PrPreviewPaneProps";
import { PreviewLead } from "../PreviewLead";
import { PreviewLinks } from "./PreviewLinks";
import { prPreviewPaneSx } from "../prPreviewPaneSx";
import { usePrPreviewPane } from "./PrPreviewPane/usePrPreviewPane";

export function PrPreviewPane(props: PrPreviewPaneProps) {
	const { preview } = props;
	const { pane, sender, footer, close, screenshots } = usePrPreviewPane(props);

	return (
		<Box sx={prPreviewPaneSx} onDrop={pane.onDrop} onDragOver={pane.onDragOver}>
			<PrPreviewHeader
				preview={preview}
				draft={pane.chain.draft}
				onClose={close}
			/>
			<PreviewLead
				newSession={preview.newSession}
				branchCheck={pane.newSessionNode?.branchCheck}
			>
				<PreviewLinks preview={preview} />
			</PreviewLead>
			<PrPreviewContent pane={pane} sender={sender} screenshots={screenshots} />
			<PrPreviewFooter {...footer} />
			<CommentSentSnackbar
				sessionName={sender.sentTo}
				onClose={sender.clearSent}
			/>
		</Box>
	);
}
