import type { SessionSocket } from "../../../useSessionSocket";
import { AdvicePayloadView } from "../../AdvicePayloadView";

export function AdvicePayloadRoute({ socket }: { socket: SessionSocket }) {
	return (
		<AdvicePayloadView createHarnessSession={socket.createHarnessSession} />
	);
}
