import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { PrPreviewHeader } from "../../App/SessionContent/PrPreviewHeader";
import { PreviewLead } from "../../App/SessionContent/PreviewLead";
import { PreviewMetadataList } from "../../App/SessionContent/PrPreviewSlideInPane/PreviewMetadataList";
import { PhoneCommentableContent } from "./PhoneCommentableContent";
import { PhoneReviewFooter } from "./PhoneReviewSheetBody/PhoneReviewFooter";
import type { usePhoneReviewPane } from "./usePhoneReviewPane";

export function PhoneReviewSheetBody({
	preview,
	review,
}: {
	preview: PrPreview;
	review: ReturnType<typeof usePhoneReviewPane>;
}) {
	return (
		<>
			<PrPreviewHeader
				preview={preview}
				draft={review.pane.chain.draft}
				onClose={review.close}
			/>
			<PreviewLead
				newSession={preview.newSession}
				branchCheck={review.pane.newSessionNode?.branchCheck}
			>
				<PreviewMetadataList items={preview.metadata ?? []} />
			</PreviewLead>
			<PhoneCommentableContent review={review} />
			<PhoneReviewFooter preview={preview} review={review} />
		</>
	);
}
