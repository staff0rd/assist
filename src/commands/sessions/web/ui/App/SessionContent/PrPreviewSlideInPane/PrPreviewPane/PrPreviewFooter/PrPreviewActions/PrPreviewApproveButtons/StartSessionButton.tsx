import { startBlocked } from "../../../usePrPane/useNewSessionSettings/startBlocked";
import type { NewSessionNode } from "../../../usePrPane/useNewSessionSettings/useNewSessionNode";
import { NewSessionNodeSelector } from "./NewSessionNodeSelector";
import { PlainApproveButton } from "./PlainApproveButton";

export function StartSessionButton({
	text,
	node,
	onApprove,
}: {
	text: string;
	node: NewSessionNode;
	onApprove: () => void;
}) {
	return (
		<>
			<NewSessionNodeSelector node={node} />
			<PlainApproveButton
				text={text}
				onApprove={onApprove}
				disabled={startBlocked(node)}
			/>
		</>
	);
}
