import { randomUUID } from "node:crypto";

const CARD_TTL_MS = 30 * 60_000;

type PinCard = {
	area: string;
	title: string;
	message: string;
	approve: (pin: string) => Promise<boolean>;
};

export class PinCards {
	private readonly cards = new Map<
		string,
		PinCard & { timer: ReturnType<typeof setTimeout> }
	>();

	open(card: PinCard): string {
		const cardId = randomUUID();
		const timer = setTimeout(() => this.cards.delete(cardId), CARD_TTL_MS);
		timer.unref?.();
		this.cards.set(cardId, { ...card, timer });
		return cardId;
	}

	take(cardId: unknown): PinCard | undefined {
		if (typeof cardId !== "string") return undefined;
		const card = this.cards.get(cardId);
		if (!card) return undefined;
		this.cards.delete(cardId);
		clearTimeout(card.timer);
		return card;
	}
}
