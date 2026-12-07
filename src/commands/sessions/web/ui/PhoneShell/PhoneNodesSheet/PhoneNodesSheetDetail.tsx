import type { HomeNodeApi } from "../../HomeNodeGate/useHomeNode";
import type { NodesSheetView } from "../PhoneNodesSheet";
import type { PhoneNodeUpdates } from "../PhoneNodeUpdates/usePhoneNodeUpdates";
import { PhoneNodeEditView } from "./PhoneNodeEditView";
import type { NodesSheetStatus } from "./PhoneNodeStatus";
import { PhoneNodeUpdateView } from "./PhoneNodeUpdateView";
import { PhoneRateLimitView } from "./PhoneRateLimitView";

type Props = {
	homeNode: HomeNodeApi;
	shown: NodesSheetView;
	status: NodesSheetStatus | undefined;
	updates: PhoneNodeUpdates | undefined;
	toList: () => void;
};

/** The view a nodes-sheet route drills into, or null for the list. */
export function PhoneNodesSheetDetail({
	homeNode,
	shown,
	status,
	updates,
	toList,
}: Props) {
	if (shown.kind === "update" && updates)
		return (
			<PhoneNodeUpdateView
				name={shown.name}
				updates={updates}
				onBack={toList}
			/>
		);
	if (shown.kind === "rateLimit")
		return (
			<PhoneRateLimitView
				harness={shown.harness}
				window={shown.window}
				status={status}
				onBack={toList}
			/>
		);
	if (shown.kind === "add" || shown.kind === "edit")
		return (
			<PhoneNodeEditView
				homeNode={homeNode}
				node={shown.kind === "edit" ? shown.node : undefined}
				onDone={toList}
			/>
		);
	return null;
}
