import { randomUUID } from "node:crypto";
import type { SessionClient } from "../broadcast";

const CARD_TTL_MS = 30 * 60_000;

export type PinCard = {
	area: string;
	pin: string;
	title: string;
	message: string;
	client: SessionClient;
	/** `<node>:<requestId>` for a card relayed from a linked node, whose PIN state lives on that node. */
	relayKey?: string;
	approve: (pin: string) => Promise<boolean>;
};

type OpenCard = PinCard & { timer: ReturnType<typeof setTimeout> };

export class PinCards {
	private readonly cards = new Map<string, OpenCard>();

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

	/** Takes the cards a confirm elsewhere has settled: a local PIN by area and PIN, a relayed one by its relay key. */
	takeSettled(
		match: { area: string; pin: string } | { relayKey: string },
	): [string, PinCard][] {
		const settled = [...this.cards].filter(([, card]) =>
			"relayKey" in match
				? card.relayKey === match.relayKey
				: !card.relayKey && card.area === match.area && card.pin === match.pin,
		);
		return settled.map(([cardId]) => [cardId, this.take(cardId) as PinCard]);
	}
}
