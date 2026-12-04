import { randomUUID } from "node:crypto";
import { requestDaemonReply } from "../sessions/daemon/requestDaemonReply";
import { showNotification } from "./showNotification";

const ROUTE_TIMEOUT_MS = 10_000;

type PinNotification = {
	area: string;
	pin: string;
	title: string;
	message: string;
	label?: string;
	phase?: number;
};

type ViewerDelivery = { node: string; app?: boolean };

type PinDelivery = { delivered: boolean } & Partial<ViewerDelivery>;

type RouteReply = { requestId?: string; node?: string; app?: boolean };

async function relayToViewerNode(
	notification: PinNotification,
): Promise<ViewerDelivery | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId) return undefined;
	const requestId = randomUUID();
	const reply = await requestDaemonReply<RouteReply>(
		{ type: "notify-pin", sessionId, requestId, ...notification },
		"notify-pin-result",
		ROUTE_TIMEOUT_MS,
	);
	if (reply?.requestId !== requestId || !reply.node) return undefined;
	return { node: reply.node, app: reply.app === true || undefined };
}

export async function deliverPinNotification(
	notification: PinNotification,
): Promise<PinDelivery> {
	const viewer = await relayToViewerNode(notification);
	if (viewer) return { delivered: true, ...viewer };
	const { title, message } = notification;
	return { delivered: showNotification({ title, message }) };
}
