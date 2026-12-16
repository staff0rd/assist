import type { PrPreview } from "../../../shared/SessionInfoBase";
import type { SessionInfo } from "../types";
import type { SessionSocket } from "../useSessionSocket";
import { PhonePinCard } from "./PhonePinCard";
import { pinCardStore, usePinCard } from "./PhonePinCard/pinCardStore";
import { PhoneSessionAsk } from "./PhoneSessionAsk";
import type { usePhoneSessionIo } from "./usePhoneSessionIo";

export function PhoneSessionPin(props: {
	session: SessionInfo;
	selected: PrPreview | undefined;
	socket: SessionSocket;
	io: ReturnType<typeof usePhoneSessionIo>;
	keyboardOpen: boolean;
}) {
	const { session, socket, keyboardOpen } = props;
	const card = usePinCard(session.id);
	if (!card) return <PhoneSessionAsk {...props} />;
	const sessionId = session.id;
	return (
		<PhonePinCard
			key={card.cardId}
			card={card}
			keyboardOpen={keyboardOpen}
			onApprove={() => socket.approveUnlockPin(sessionId)}
			onDismiss={() => socket.dismissUnlockPin(sessionId)}
			onClose={() => pinCardStore.close(sessionId)}
		/>
	);
}
