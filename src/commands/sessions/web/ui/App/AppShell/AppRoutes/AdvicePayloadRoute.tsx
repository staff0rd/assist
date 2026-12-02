import type { SessionSocket } from "../../../useSessionSocket";
import { AdvicePayloadView } from "../../AdvicePayloadView";
import { selectedCardId } from "../selectedCardId";

export function AdvicePayloadRoute({ socket }: { socket: SessionSocket }) {
	return (
		<AdvicePayloadView
			sessions={socket.sessions}
			cardId={selectedCardId(socket)}
			sendInput={socket.sendInput}
		/>
	);
}
