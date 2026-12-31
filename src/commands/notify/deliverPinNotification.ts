import { randomUUID } from "node:crypto";
import { requestDaemonReply } from "../sessions/daemon/requestDaemonReply";
import { resolveNodeName } from "../sessions/shared/resolveNodeName";
import type { PinDelivery, PinDestination } from "./PinDelivery";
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

type RouteReply = Partial<PinDestination> & {
	requestId?: string;
	shown?: boolean;
};

type PinRoute = PinDestination & { shown: boolean };

async function routeThroughDaemon(
	notification: PinNotification,
): Promise<PinRoute | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId) return undefined;
	const requestId = randomUUID();
	const reply = await requestDaemonReply<RouteReply>(
		{ type: "notify-pin", sessionId, requestId, ...notification },
		"notify-pin-result",
		ROUTE_TIMEOUT_MS,
	);
	if (reply?.requestId !== requestId || !reply.node) return undefined;
	// why: a daemon still running an older version names a node only when the active viewer's node showed the PIN
	const { node, rule = "active-viewer", shown = true, app } = reply;
	return { node, rule, shown, ...(app && { app }) };
}

export async function deliverPinNotification(
	notification: PinNotification,
): Promise<PinDelivery> {
	const route = await routeThroughDaemon(notification);
	if (route?.shown) {
		const { shown: delivered, ...destination } = route;
		return { delivered, ...destination };
	}
	const { title, message } = notification;
	return {
		delivered: showNotification({ title, message }),
		node: route?.node ?? resolveNodeName(),
		rule: route?.rule ?? "local",
	};
}
