import { randomUUID } from "node:crypto";
import { type SessionClient, sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import { linkUnavailableReason } from "./linkUnavailableReason";
import type { NodeLinks } from "./NodeLinks";
import { splitNodeSessionId } from "./splitNodeSessionId";

type Msg = Record<string, unknown>;

export function routeToLinkedSession(
	client: SessionClient,
	links: NodeLinks,
	data: Msg,
	refusal: (sessionId: string, reason: string) => Msg,
): Msg | undefined {
	const sessionId = data.sessionId;
	if (typeof sessionId !== "string") return data;
	const split = splitNodeSessionId(sessionId);
	if (!split) return data;
	if (split.node === links.localNode()) return { ...data, sessionId: split.id };
	const reason = linkUnavailableReason(links, split.node);
	if (reason) {
		daemonLog(`${data.type} requested: id=${sessionId} ${reason}`);
		sendTo(client, refusal(sessionId, reason));
		return undefined;
	}
	links.route(client, { ...data, requestId: data.requestId ?? randomUUID() });
	return undefined;
}
