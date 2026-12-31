import { daemonLog } from "../daemonLog";
import { acceptPeerHello } from "./acceptPeerHello";
import type { LinkContext } from "./LinkContext";
import { relayLinkMessage } from "./relayLinkMessage";
import { linkClient, sendToLink, setLinkState } from "./setLinkState";
import { clearRelayedPinCard } from "./clearRelayedPinCard";
import { showRelayedPin } from "./showRelayedPin";
import { blockLink, disconnectLink, failLink } from "./teardownLink";

function onHello(ctx: LinkContext, msg: Record<string, unknown>): void {
	const verdict = acceptPeerHello(ctx.spec.name, msg);
	const previousVersion = ctx.peer?.version;
	if (verdict.peer) ctx.peer = verdict.peer;
	if (verdict.peer && verdict.peer.version !== previousVersion)
		ctx.deps.onStateChanged();
	if (verdict.kind === "reject") {
		disconnectLink(ctx);
		return failLink(ctx, verdict.reason);
	}
	if (verdict.kind === "block") return blockLink(ctx, verdict.reason);
	if (ctx.blockedMessage)
		daemonLog(
			`link ${ctx.spec.name} ws: peer now reports ${verdict.peer.version}; protocol block cleared`,
		);
	ctx.blockedMessage = undefined;
	ctx.protocol = verdict.protocol;
	ctx.greeted = true;
	ctx.breaker.clear();
	ctx.lastError = undefined;
	setLinkState(ctx, "connected");
	sendToLink(ctx, ctx.deps.dashboards.localUse());
	ctx.deps.onHistoryChanged();
}

export function onLinkLine(ctx: LinkContext, line: string): void {
	let msg: Record<string, unknown>;
	try {
		msg = JSON.parse(line);
	} catch {
		return;
	}
	if (msg.type === "hello") return onHello(ctx, msg);
	if (!ctx.greeted) return;
	if (msg.type === "notify-pin") return showRelayedPin(ctx, msg);
	if (msg.type === "notify-pin-result")
		return ctx.deps.pins.settleDelivery(msg.requestId, {
			delivered: msg.delivered === true,
		});
	if (msg.type === "relayed-pin-approved")
		return ctx.deps.pins.settleDelivery(`approve:${msg.requestId}`, {
			delivered: msg.approved === true,
		});
	if (msg.type === "relayed-pin-cleared") return clearRelayedPinCard(ctx, msg);
	if (ctx.deps.dashboards.receive(ctx.spec.name, linkClient(ctx), msg)) return;
	relayLinkMessage(ctx.relay, msg);
}
