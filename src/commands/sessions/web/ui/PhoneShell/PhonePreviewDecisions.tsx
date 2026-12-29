import Box from "@mui/material/Box";
import type { PreviewStartTarget } from "../../../shared/PreviewDecision";
import { startBlocked } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/startBlocked";
import type { NewSessionNode } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useNewSessionNode";
import { useStartNodeChoice } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/useStartNodeChoice";
import { PhoneDecisionButton } from "./PhoneDecisionButton";
import { PhoneNewSessionNodeRow } from "./PhoneNewSessionNodeRow";
import { PhoneStartNodeRow } from "./PhoneStartNodeRow";

export function PhonePreviewDecisions({
	approveText,
	canStart,
	startOrigin,
	cwd,
	newSessionNode,
	sending,
	onReject,
	onApprove,
	onApproveAndStart,
}: {
	approveText: string;
	canStart: boolean;
	startOrigin?: string | undefined;
	cwd?: string | undefined;
	newSessionNode?: NewSessionNode | undefined;
	sending: boolean;
	onReject: () => void;
	onApprove: () => void;
	onApproveAndStart: (startOn?: PreviewStartTarget) => void;
}) {
	const startNode = useStartNodeChoice(cwd, startOrigin);
	return (
		<Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
			{canStart && <PhoneStartNodeRow startNode={startNode} />}
			<PhoneNewSessionNodeRow node={newSessionNode} />
			<Box sx={{ display: "flex", gap: 1 }}>
				<PhoneDecisionButton
					variant="outlined"
					color="error"
					disabled={sending}
					onClick={onReject}
				>
					Reject
				</PhoneDecisionButton>
				<PhoneDecisionButton
					variant={canStart ? "tonal" : "contained"}
					disabled={sending || startBlocked(newSessionNode)}
					onClick={onApprove}
				>
					{approveText}
				</PhoneDecisionButton>
				{canStart && (
					<PhoneDecisionButton
						wide
						variant="contained"
						disabled={sending}
						onClick={() => onApproveAndStart(startNode.target)}
					>
						Approve + start
					</PhoneDecisionButton>
				)}
			</Box>
		</Box>
	);
}
