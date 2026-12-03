import { PreviewBody } from "./PrPreviewContent/PreviewBody";
import { ScreenshotsSection } from "./PrPreviewContent/ScreenshotsSection";
import type { usePrPane } from "./usePrPane";
import { criteriaParts } from "./PrPreviewContent/criteriaParts";
import type { CriterionCommentSender } from "./PrPreviewContent/CriterionCommentSender";

export function PrPreviewContent({
	pane,
	sender,
	screenshots,
}: {
	pane: ReturnType<typeof usePrPane>;
	sender?: CriterionCommentSender;
	screenshots: boolean;
}) {
	return (
		<PreviewBody
			{...criteriaParts(pane, sender)}
			ranges={pane.ranges}
			wrapperRef={pane.wrapperRef}
			contentRef={pane.contentRef}
			dragRects={pane.dragRects}
			dragColor={pane.dragColor}
			onMouseDown={pane.onMouseDown}
			footer={
				screenshots ? (
					<ScreenshotsSection
						screenshots={pane.screenshots}
						uploads={pane.uploads}
						onRemove={pane.removeScreenshot}
						onUpdate={pane.updateScreenshot}
					/>
				) : undefined
			}
		/>
	);
}
