import { pinCardContent } from "../pins/pinCardContent";
import { sendPinCard } from "../pins/sendPinCard";
import type { LinkContext } from "./LinkContext";
import { sendToLink } from "./setLinkState";
import { toNodeSessionId } from "./splitNodeSessionId";

type Msg = Record<string, unknown>;

const APPROVE_TIMEOUT_MS = 30_000;

export const relayKey = (node: string, requestId: string): string =>
	`${node}:${requestId}`;

function approveOverLink(ctx: LinkContext, requestId: string) {
	return (pin: string) =>
		new Promise<boolean>((resolve) => {
			const key = `approve:${requestId}`;
			const { pins } = ctx.deps;
			pins.awaitDelivery(key, APPROVE_TIMEOUT_MS, (r) => resolve(r.delivered));
			if (!sendToLink(ctx, { type: "relayed-pin-approve", requestId, pin }))
				pins.settleDelivery(key, { delivered: false });
		});
}

/** Shows a peer session's PIN in the iOS app viewing it from this node, when that is where its viewer is. */
export function showRelayedPinCard(ctx: LinkContext, msg: Msg): boolean {
	const { viewerId, viewerApp, sessionId, requestId } = msg;
	if (viewerApp !== true || typeof viewerId !== "string") return false;
	if (typeof sessionId !== "string" || typeof requestId !== "string")
		return false;
	const { pins } = ctx.deps;
	const client = pins.viewerClient(viewerId);
	const content = pinCardContent(
		toNodeSessionId(ctx.spec.name, sessionId),
		msg,
	);
	if (!client || !content) return false;
	sendPinCard(
		client,
		pins.cards,
		content,
		approveOverLink(ctx, requestId),
		relayKey(ctx.spec.name, requestId),
	);
	return true;
}
