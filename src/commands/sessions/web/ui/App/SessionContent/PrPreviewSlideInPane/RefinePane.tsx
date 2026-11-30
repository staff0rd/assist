import { Box, Divider } from "@mui/material";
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
	onDecision,
}: Pick<PrPreviewPaneProps, "preview" | "session" | "onDecision">) {
	const pane = useRefinePane(preview, session?.node);
	const done = () =>
		onDecision("approve", {
			...miroDecisionDetails(),
			body: JSON.stringify(refineOutcome(pane.stories)),
		});

	return (
		<Box sx={prPreviewPaneSx}>
			<PrPreviewHeader preview={preview} draft={false} />
			<Divider />
			<RefinePaneBody pane={pane} />
			<Divider />
			<RefineFooter
				tally={refineTally(pane.stories)}
				current={pane.current}
				total={pane.stories.length}
				onSelect={pane.select}
				onDone={done}
			/>
		</Box>
	);
}
