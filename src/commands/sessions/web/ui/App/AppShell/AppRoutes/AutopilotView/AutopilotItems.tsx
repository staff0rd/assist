import type { AutopilotStatus } from "../../../../../../daemon/autopilot/AutopilotStatus";
import type { AutopilotItemView } from "../../../../../autopilot/AutopilotItemView";
import { DeliveredSection } from "./DeliveredSection";
import { RunHistory } from "./RunHistory";
import { RunningSection } from "./RunningSection";
import { splitAutopilotItems } from "./splitAutopilotItems";

export function AutopilotItems({
	status,
	items,
	cwd,
	busy,
	onStop,
	onOpen,
	onResume,
}: {
	status: AutopilotStatus;
	items: AutopilotItemView[];
	cwd: string;
	busy: boolean;
	onStop: (itemId?: number) => void;
	onOpen: (sessionId: string) => void;
	onResume: (itemId: number) => void;
}) {
	const { running, delivered } = splitAutopilotItems(items);
	return (
		<>
			<RunningSection
				status={status}
				running={running}
				cwd={cwd}
				busy={busy}
				onStop={onStop}
				onOpen={onOpen}
			/>
			<DeliveredSection
				delivered={delivered}
				cwd={cwd}
				busy={busy}
				onResume={onResume}
			/>
			<RunHistory runs={status.runs} />
		</>
	);
}
