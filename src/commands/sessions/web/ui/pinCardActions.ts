import { pinCardStore } from "./PhoneShell/PhonePinCard/pinCardStore";

type SendFn = (msg: object) => boolean;

export function pinCardActions(send: SendFn) {
	return {
		approveUnlockPin: (sessionId: string) => {
			const card = pinCardStore.get(sessionId);
			if (!card) return;
			pinCardStore.mark(sessionId, "approving");
			const { cardId, pin } = card;
			if (!send({ type: "unlock-pin-approve", cardId, pin }))
				pinCardStore.resolve(cardId, "failed");
		},
		dismissUnlockPin: (sessionId: string) => {
			const card = pinCardStore.get(sessionId);
			if (!card) return;
			send({ type: "unlock-pin-dismiss", cardId: card.cardId });
			pinCardStore.resolve(card.cardId, "dismissed");
		},
	};
}
