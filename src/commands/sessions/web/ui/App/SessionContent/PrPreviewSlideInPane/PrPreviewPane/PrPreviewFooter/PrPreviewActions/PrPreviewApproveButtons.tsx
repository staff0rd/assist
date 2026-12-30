import type { PreviewStartTarget } from "../../../../../../../../shared/PreviewDecision";
import type { NewSessionHarness } from "../../usePrPane/useNewSessionSettings/useNewSessionHarness";
import type { NewSessionNode } from "../../usePrPane/useNewSessionSettings/useNewSessionNode";
import { ApproveOrStartButtons } from "./PrPreviewApproveButtons/ApproveOrStartButtons";
import { PlainApproveButton } from "./PrPreviewApproveButtons/PlainApproveButton";
import { StartSessionButton } from "./PrPreviewApproveButtons/StartSessionButton";

export function PrPreviewApproveButtons({
	approveText,
	canStart,
	newSessionNode,
	newSessionHarness,
	onApprove,
	...start
}: {
	approveText: string;
	canStart: boolean;
	startOrigin?: string | undefined;
	cwd?: string | undefined;
	newSessionNode?: NewSessionNode | undefined;
	newSessionHarness?: NewSessionHarness | undefined;
	onApprove: () => void;
	onApproveAndStart: (startOn?: PreviewStartTarget, yolo?: boolean) => void;
}) {
	if (newSessionNode || newSessionHarness)
		return (
			<StartSessionButton
				text={approveText}
				node={newSessionNode}
				harness={newSessionHarness}
				onApprove={onApprove}
			/>
		);
	if (!canStart)
		return <PlainApproveButton text={approveText} onApprove={onApprove} />;
	return <ApproveOrStartButtons onApprove={onApprove} {...start} />;
}
