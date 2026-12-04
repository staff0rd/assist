import type { SessionClient } from "../broadcast";
import { ViewerConnections } from "../ViewerConnections";
import { PinCards } from "./PinCards";

const RELAYED_CARD_TTL_MS = 30 * 60_000;

type PinReply = { delivered: boolean; app?: boolean };

type Waiter = {
	settle: (reply: PinReply) => void;
	timer: ReturnType<typeof setTimeout>;
};

type RelayedCard = {
	sessionId: string;
	area: string;
	pin: string;
	peer: SessionClient;
};

export class PinRelay {
	private readonly deliveries = new Map<string, Waiter>();
	readonly cards = new PinCards();
	private readonly relayedCards = new Map<string, RelayedCard>();

	readonly viewers = new ViewerConnections();

	viewerClient = (viewerId: string): SessionClient | undefined =>
		this.viewers.clientFor(viewerId);

	awaitDelivery(
		requestId: string,
		timeoutMs: number,
		settle: (reply: PinReply) => void,
	): void {
		const timer = setTimeout(
			() => this.settleDelivery(requestId, { delivered: false }),
			timeoutMs,
		);
		timer.unref?.();
		this.deliveries.set(requestId, { settle, timer });
	}

	settleDelivery(requestId: unknown, reply: PinReply): void {
		if (typeof requestId !== "string") return;
		const waiter = this.deliveries.get(requestId);
		if (!waiter) return;
		this.deliveries.delete(requestId);
		clearTimeout(waiter.timer);
		waiter.settle(reply);
	}

	holdRelayedCard(requestId: string, card: RelayedCard): void {
		this.relayedCards.set(requestId, card);
		const timer = setTimeout(
			() => this.relayedCards.delete(requestId),
			RELAYED_CARD_TTL_MS,
		);
		timer.unref?.();
	}

	takeRelayedCard(
		requestId: unknown,
		peer: SessionClient,
	): RelayedCard | undefined {
		if (typeof requestId !== "string") return undefined;
		const card = this.relayedCards.get(requestId);
		if (card?.peer !== peer) return undefined;
		this.relayedCards.delete(requestId);
		return card;
	}

	/** Takes the relayed cards whose PIN was confirmed on this node, returning their request ids. */
	takeConfirmedRelayed(
		area: string,
		pin: string,
	): { requestId: string; peer: SessionClient }[] {
		const settled = [...this.relayedCards].filter(
			([, card]) => card.area === area && card.pin === pin,
		);
		for (const [requestId] of settled) this.relayedCards.delete(requestId);
		return settled.map(([requestId, { peer }]) => ({ requestId, peer }));
	}
}
