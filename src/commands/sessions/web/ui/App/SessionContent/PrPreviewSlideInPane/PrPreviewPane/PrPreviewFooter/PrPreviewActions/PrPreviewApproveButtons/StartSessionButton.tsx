import { startBlocked } from "../../../usePrPane/useNewSessionSettings/startBlocked";
import type { NewSessionHarness } from "../../../usePrPane/useNewSessionSettings/useNewSessionHarness";
import type { NewSessionNode } from "../../../usePrPane/useNewSessionSettings/useNewSessionNode";
import { NewSessionHarnessPicker } from "./NewSessionHarnessPicker";
import { NewSessionNodeSelector } from "./NewSessionNodeSelector";
import { PlainApproveButton } from "./PlainApproveButton";

export function StartSessionButton({
	text,
	node,
	harness,
	onApprove,
}: {
	text: string;
	node: NewSessionNode | undefined;
	harness: NewSessionHarness | undefined;
	onApprove: () => void;
}) {
	return (
		<>
			{harness && <NewSessionHarnessPicker harness={harness} />}
			{node && <NewSessionNodeSelector node={node} />}
			<PlainApproveButton
				text={text}
				onApprove={onApprove}
				disabled={startBlocked(node)}
			/>
		</>
	);
}
