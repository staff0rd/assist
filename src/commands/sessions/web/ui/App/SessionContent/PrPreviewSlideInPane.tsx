import { closedPreviewDetails } from "./closedPreviewDetails";
import { kindPane } from "./PrPreviewSlideInPane/kindPane";
import { PrPreviewPane } from "./PrPreviewSlideInPane/PrPreviewPane";
import { previewPaneCapabilities } from "./PrPreviewSlideInPane/previewPaneCapabilities";
import type { PrPreviewPaneProps } from "./PrPreviewSlideInPane/PrPreviewPaneProps";
import { ShowPane } from "./ShowPane";

export function PrPreviewSlideInPane(props: PrPreviewPaneProps) {
	const { preview, onDecision, session, ...pane } = props;
	if (previewPaneCapabilities(preview.kind).closeOnly)
		return (
			<ShowPane
				preview={preview}
				session={session}
				sendInput={pane.sendInput}
				onClose={() => onDecision("reject", closedPreviewDetails())}
			/>
		);

	return (
		kindPane(props) ?? (
			<PrPreviewPane
				preview={preview}
				session={session}
				onDecision={onDecision}
				{...pane}
			/>
		)
	);
}
