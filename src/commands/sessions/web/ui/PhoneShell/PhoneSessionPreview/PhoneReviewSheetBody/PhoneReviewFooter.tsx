import Box from "@mui/material/Box";
import { useState } from "react";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import { PreviewToggles } from "../../../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/PreviewToggles";
import { PhonePreviewDecisions } from "../../PhonePreviewDecisions";
import { PhoneRejectReason } from "../PhoneRejectReason";
import { PhoneReviewCommentList } from "../PhoneReviewCommentList";
import { PhoneReviewCommentsLink } from "../PhoneReviewCommentsLink";
import type { usePhoneReviewPane } from "../usePhoneReviewPane";

const footerSx = {
	flex: "none",
	display: "flex",
	flexDirection: "column",
	gap: 1.25,
	px: 2,
	pt: 1.5,
	pb: 2,
	borderTop: 1,
	borderColor: "divider",
} as const;

export function PhoneReviewFooter({
	preview,
	review,
}: {
	preview: PrPreview;
	review: ReturnType<typeof usePhoneReviewPane>;
}) {
	const { options, pane } = review;
	const [listOpen, setListOpen] = useState(false);
	return (
		<>
			<Box sx={footerSx}>
				<PreviewToggles
					chain={options.isPr ? pane.chain : undefined}
					newPr={preview.prNumber === null}
					onChainChange={pane.setChain}
					alsoToChannel={pane.alsoToChannel}
					onAlsoToChannelChange={pane.setAlsoToChannel}
					newSessionSettings={pane.newSessionSettings}
					onNewSessionSettingsChange={pane.setNewSessionSettings}
				/>
				<PhoneRejectReason
					value={review.reason}
					onChange={review.setReason}
					inputRef={review.reasonRef}
				/>
				<PhoneReviewCommentsLink
					count={pane.comments.length}
					onOpen={() => setListOpen(true)}
				/>
				<PhonePreviewDecisions {...review.decisions} />
			</Box>
			<PhoneReviewCommentList
				open={listOpen}
				comments={pane.comments}
				colors={pane.commentColors}
				onClose={() => setListOpen(false)}
				onRemove={pane.remove}
				decisions={review.decisions}
			/>
		</>
	);
}
