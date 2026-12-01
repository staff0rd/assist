import { Box, Divider } from "@mui/material";
import { CommentSentSnackbar } from "../../CommentSentSnackbar";
import { useHighLevelDiffComments } from "./HighLevelReviewPane/useHighLevelReviewPane/useHighLevelDiffComments";
import { miroDecisionDetails } from "../miroDecisionDetails";
import { PrPreviewHeader } from "../PrPreviewHeader";
import { prPreviewPaneSx } from "../prPreviewPaneSx";
import type { PrPreviewPaneProps } from "./PrPreviewPaneProps";
import { RefineFooter } from "./RefinePane/RefineFooter";
import { refineOutcome } from "./RefinePane/refineOutcome";
import { RefinePaneBody } from "./RefinePane/RefinePaneBody";
import { refineTally } from "./RefinePane/refineTally";
import { useRefinePane } from "./RefinePane/useRefinePane";

export function RefinePane({
	preview,
	session,
	sendInput,
	onDecision,
}: Pick<
	PrPreviewPaneProps,
	"preview" | "session" | "sendInput" | "onDecision"
>) {
	const pane = useRefinePane(preview, session?.node, session?.id);
	const { comments, sentTo, clearSent } = useHighLevelDiffComments(
		session,
		sendInput,
	);
	const done = () =>
		onDecision("approve", {
			...miroDecisionDetails(),
			body: JSON.stringify(refineOutcome(pane.stories)),
		});
	const close = () => onDecision("approve", miroDecisionDetails());

	return (
		<Box sx={prPreviewPaneSx}>
			<PrPreviewHeader preview={preview} draft={false} />
			<Divider />
			<RefinePaneBody pane={pane} comments={comments} />
			<Divider />
			<RefineFooter
				tally={refineTally(pane.stories)}
				lastEvent={pane.lastEvent}
				current={pane.current}
				total={pane.stories.length}
				onSelect={pane.select}
				onDone={done}
				onClose={close}
			/>
			<CommentSentSnackbar sessionName={sentTo} onClose={clearSent} />
		</Box>
	);
}
