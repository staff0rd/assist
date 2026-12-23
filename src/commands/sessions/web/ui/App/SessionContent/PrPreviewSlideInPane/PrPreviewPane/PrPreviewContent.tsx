import { PreviewBody } from "./PrPreviewContent/PreviewBody";
import { PreviewDiffBar } from "./PrPreviewContent/PreviewDiffBar";
import { usePaneDiff } from "./PrPreviewContent/usePaneDiff";
import { ScreenshotsSection } from "./PrPreviewContent/ScreenshotsSection";
import type { usePrPane } from "./usePrPane";
import { criteriaControl } from "./PrPreviewContent/criteriaControl";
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
	const { text, diff, outlineDiff } = usePaneDiff(pane);
	return (
		<>
			{diff && <PreviewDiffBar diff={diff} />}
			<PreviewBody
				{...text}
				control={criteriaControl(pane, sender, outlineDiff)}
				diff={diff}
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
		</>
	);
}
