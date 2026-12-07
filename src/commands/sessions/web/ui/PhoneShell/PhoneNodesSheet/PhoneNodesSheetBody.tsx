import type { HomeNodeApi } from "../../HomeNodeGate/useHomeNode";
import type { NodesSheetView } from "../PhoneNodesSheet";
import type { PhoneNodeUpdates } from "../PhoneNodeUpdates/usePhoneNodeUpdates";
import { PhoneNodesList } from "./PhoneNodesList";
import { PhoneNodesSheetDetail } from "./PhoneNodesSheetDetail";
import type { NodesSheetStatus } from "./PhoneNodeStatus";

type Props = {
	homeNode: HomeNodeApi;
	shown: NodesSheetView;
	onView: (view: NodesSheetView | null) => void;
	status: NodesSheetStatus | undefined;
	updates: PhoneNodeUpdates | undefined;
};

export function PhoneNodesSheetBody({
	homeNode,
	shown,
	onView,
	status,
	updates,
}: Props) {
	if (shown.kind !== "list" && (shown.kind !== "update" || updates))
		return (
			<PhoneNodesSheetDetail
				homeNode={homeNode}
				shown={shown}
				status={status}
				updates={updates}
				toList={() => onView({ kind: "list" })}
			/>
		);
	return (
		<PhoneNodesList
			homeNode={homeNode}
			status={status}
			updates={updates}
			onClose={() => onView(null)}
			onEdit={(node) => onView({ kind: "edit", node })}
			onAdd={() => onView({ kind: "add" })}
			onOpenUpdate={(name) => onView({ kind: "update", name })}
			onOpenRateLimit={(harness, window) =>
				onView({ kind: "rateLimit", harness, window })
			}
		/>
	);
}
