import {
	request as httpRequest,
	type IncomingMessage,
	type OutgoingHttpHeaders,
	type ServerResponse,
} from "node:http";
import { request as httpsRequest } from "node:https";
import { newTraceId, TRACE_HEADER } from "../shared/newTraceId";
import { resolveNodeName } from "../shared/resolveNodeName";
import { boundUpstream } from "./boundUpstream";
import { peerTimeoutFor } from "./peerTimeoutFor";
import { relayPeerResponse } from "./relayPeerResponse";
import { respondUnreachable } from "./respondUnreachable";

const LINKED_FROM_HEADER = "x-assist-linked-from";

/** `advice` follows the reason when the peer cannot be reached. */
type ForwardOptions = { headers?: OutgoingHttpHeaders; advice?: string };

export function forwardToPeer(
	req: IncomingMessage,
	res: ServerResponse,
	node: string,
	url: URL,
	{ headers = {}, advice = "" }: ForwardOptions = {},
): Promise<void> {
	const started = Date.now();
	const traceId = newTraceId();
	const label = `link ${node} http: ${req.method} ${url.pathname} trace=${traceId}`;
	const log = (outcome: string) =>
		console.log(`${label} -> ${outcome} (${Date.now() - started}ms)`);
	const send = url.protocol === "https:" ? httpsRequest : httpRequest;
	res.setHeader(TRACE_HEADER, traceId);
	return new Promise((resolve) => {
		const upstream = send(
			url,
			{
				method: req.method,
				headers: {
					...req.headers,
					...headers,
					host: url.host,
					[LINKED_FROM_HEADER]: resolveNodeName(),
					[TRACE_HEADER]: traceId,
				},
			},
			(peer) => relayPeerResponse(peer, res, url.pathname, log, resolve),
		);
		boundUpstream(upstream, res, peerTimeoutFor(url.pathname));
		upstream.on("error", (error) => {
			log(`failed: ${error.message}`);
			respondUnreachable(res, `${node} unreachable: ${error.message}${advice}`);
			resolve();
		});
		req.pipe(upstream);
	});
}
