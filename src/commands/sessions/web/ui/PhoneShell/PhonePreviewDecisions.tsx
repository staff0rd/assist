import Box from "@mui/material/Box";
import type { PreviewStartTarget } from "../../../shared/PreviewDecision";
import { startBlocked } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/startBlocked";
import type { NewSessionHarness } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useNewSessionHarness";
import type { NewSessionNode } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useNewSessionNode";
import { useStartNodeChoice } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/useStartNodeChoice";
import { PhoneNewSessionStartRow } from "./PhoneNewSessionStartRow";
import { PhoneDecisionButtonRow } from "./PhonePreviewDecisions/PhoneDecisionButtonRow";
import { PhoneStartNodeRow } from "./PhoneStartNodeRow";

export function PhonePreviewDecisions({
	approveText,
	canStart,
	startOrigin,
	cwd,
	newSessionNode,
	newSessionHarness,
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
	newSessionHarness?: NewSessionHarness | undefined;
	sending: boolean;
	onReject: () => void;
	onApprove: () => void;
	onApproveAndStart: (startOn?: PreviewStartTarget) => void;
}) {
	const startNode = useStartNodeChoice(cwd, startOrigin);
	return (
		<Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
			{canStart && <PhoneStartNodeRow startNode={startNode} />}
			<PhoneNewSessionStartRow
				node={newSessionNode}
				harness={newSessionHarness}
			/>
			<PhoneDecisionButtonRow
				approveText={approveText}
				canStart={canStart}
				sending={sending}
				approveBlocked={startBlocked(newSessionNode)}
				onReject={onReject}
				onApprove={onApprove}
				onStart={() => onApproveAndStart(startNode.target)}
			/>
		</Box>
	);
}
