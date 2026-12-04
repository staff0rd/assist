import { useSyncExternalStore } from "react";

type PinCardOutcome = "approving" | "approved" | "failed" | "dismissed";

export type PinCard = {
	cardId: string;
	sessionId: string;
	area: string;
	pin: string;
	label?: string;
	phase?: number;
	outcome?: PinCardOutcome;
};

type Msg = Record<string, unknown>;

const cards = new Map<string, PinCard>();
const listeners = new Set<() => void>();

function emit(): void {
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

function parseCard(msg: Msg): PinCard | undefined {
	const { cardId, sessionId, area, pin, label, phase } = msg;
	if (typeof cardId !== "string" || typeof sessionId !== "string")
		return undefined;
	if (typeof area !== "string" || typeof pin !== "string") return undefined;
	return {
		cardId,
		sessionId,
		area,
		pin,
		...(typeof label === "string" && { label }),
		...(typeof phase === "number" && { phase }),
	};
}

function findByCardId(cardId: unknown): PinCard | undefined {
	for (const card of cards.values()) if (card.cardId === cardId) return card;
	return undefined;
}

/** Holds unlock PINs sent to this app only; they never enter session state. */
export const pinCardStore = {
	show(msg: Msg): void {
		const card = parseCard(msg);
		if (!card) return;
		cards.set(card.sessionId, card);
		emit();
	},
	resolve(cardId: unknown, outcome: PinCardOutcome): void {
		const card = findByCardId(cardId);
		if (!card) return;
		cards.set(card.sessionId, { ...card, pin: "", outcome });
		emit();
	},
	mark(sessionId: string, outcome: PinCardOutcome): void {
		const card = cards.get(sessionId);
		if (!card) return;
		cards.set(sessionId, { ...card, outcome });
		emit();
	},
	closeCard(cardId: unknown): void {
		const card = findByCardId(cardId);
		if (card) pinCardStore.close(card.sessionId);
	},
	close(sessionId: string): void {
		if (cards.delete(sessionId)) emit();
	},
	get: (sessionId: string): PinCard | undefined => cards.get(sessionId),
	clear(): void {
		cards.clear();
		emit();
	},
};

export function usePinCard(sessionId: string): PinCard | undefined {
	return useSyncExternalStore(subscribe, () => cards.get(sessionId));
}
