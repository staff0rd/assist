import { getCurrentOrigin } from "../../../backlog/getCurrentOrigin";
import { newTraceId } from "../../shared/newTraceId";
import { daemonLog } from "../daemonLog";
import { isLinkCreate, sessionRefKeys } from "./isLinkCreate";
import { readSessionPin } from "./readSessionPin";
import { splitNodeSessionId } from "./splitNodeSessionId";

type Msg = Record<string, unknown>;

export function pinnedSuffix(node: string): string {
	return ` This repo only runs on ${node}.`;
}

function dropForeignRefs(data: Msg, node: string, localNode: string): void {
	for (const key of sessionRefKeys(data.type)) {
		const value = data[key];
		if (typeof value !== "string") continue;
		const owner = splitNodeSessionId(value)?.node ?? localNode;
		if (owner !== node) delete data[key];
	}
}

/**
 * Rewrites a create in place to target its repo's `sessions.node`. A remote
 * pin swaps `cwd` for `pinnedOrigin` so the pinned node starts the session in
 * its own clone. Returns an error message when the pin can't be honoured.
 */
export function pinCreate(data: Msg, localNode: string): string | undefined {
	if (!isLinkCreate(data.type) || typeof data.cwd !== "string" || !data.cwd)
		return undefined;
	const node = readSessionPin(data.cwd);
	if (!node) return undefined;
	const requested =
		typeof data.node === "string" && data.node ? data.node : localNode;
	const traceId =
		typeof data.traceId === "string" ? data.traceId : newTraceId();
	const cwd = data.cwd;
	dropForeignRefs(data, node, localNode);
	data.node = node;
	data.traceId = traceId;
	if (node !== localNode) {
		const origin = getCurrentOrigin(cwd);
		if (origin.startsWith("local:"))
			return `${cwd} has no git remote to find its clone on ${node}.${pinnedSuffix(node)}`;
		delete data.cwd;
		data.pinnedOrigin = origin;
	}
	if (node !== requested)
		daemonLog(
			`${data.type} (cwd=${cwd}) requested on ${requested}, pinned to ${node} by sessions.node trace=${traceId}`,
		);
	return undefined;
}
