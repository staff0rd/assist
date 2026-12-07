import { type SessionClient, sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { NodeLink } from "./NodeLink";
import { pinCreate, pinnedSuffix } from "./pinCreate";
import { resolveLinkTarget } from "./resolveLinkTarget";

function refuse(
	client: SessionClient,
	data: Record<string, unknown>,
	message: string,
) {
	sendTo(client, {
		type: "error",
		message,
		requestType: data.type,
		traceId: data.traceId,
	});
	return true;
}

export function routeToLink(
	links: Map<string, NodeLink>,
	localNode: string,
	client: SessionClient,
	data: Record<string, unknown>,
): boolean {
	const pinError = pinCreate(data, localNode);
	if (pinError) {
		daemonLog(`link routing: refusing ${data.type}: ${pinError}`);
		return refuse(client, data, pinError);
	}
	const target = resolveLinkTarget(data, localNode, (node) => links.has(node));
	if (target.kind === "local") return false;
	const link = links.get(target.node);
	if (link) {
		link.route(client, data);
		return true;
	}
	daemonLog(`link routing: ${data.type} names unknown node ${target.node}`);
	const pinned = typeof data.pinnedOrigin === "string";
	return refuse(
		client,
		data,
		pinned
			? `${target.node} unavailable: no link to ${target.node}.${pinnedSuffix(target.node)}`
			: `No link to node ${target.node}`,
	);
}
