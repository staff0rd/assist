import { PreviewBody } from "./PrPreviewContent/PreviewBody";
import { PreviewDiffBar } from "./PrPreviewContent/PreviewDiffBar";
import { usePreviewDiff } from "./PrPreviewContent/usePreviewDiff";
import { usePreviousParts } from "./PrPreviewContent/usePreviousParts";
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
	const parts = criteriaParts(pane, sender);
	const diff = usePreviewDiff(
		usePreviousParts(pane.previousBody, pane.criteria?.kind === "outline"),
		parts,
		pane.contentRef,
	);
	return (
		<>
			{diff && <PreviewDiffBar diff={diff} />}
			<PreviewBody
				{...parts}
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
