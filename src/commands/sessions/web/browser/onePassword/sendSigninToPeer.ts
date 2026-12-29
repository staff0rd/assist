import { SUBMIT_SIGNIN_PATH } from "../../../../extension/browserLink/types";
import { findLinkSpec } from "../../../shared/loadLinkSpecs";
import { newTraceId, TRACE_HEADER } from "../../../shared/newTraceId";
import { resolveNodeName } from "../../../shared/resolveNodeName";
import { unansweredByPeer } from "../../../shared/unansweredByPeer";
import { peerTimeoutFor } from "../../peerTimeoutFor";
import type { SigninSubmission } from "../parseSigninSubmission";
import type { SigninSent } from "../sendSigninToFirefox";

const failed = (status: number, error: string): SigninSent => ({
	status,
	body: { error },
});

/** Sends the values to the web server on the linked node that holds the request. */
export async function sendSigninToPeer(
	node: string,
	{ request, host, values }: SigninSubmission,
): Promise<SigninSent> {
	const link = findLinkSpec(node);
	if (!link) return failed(404, `No link to node ${node}`);
	const url = new URL(SUBMIT_SIGNIN_PATH, link.url);
	const trace = newTraceId();
	const log = (outcome: string | number) =>
		console.log(
			`link ${node} http: POST ${url.pathname} trace=${trace} -> ${outcome}`,
		);
	try {
		const response = await fetch(url, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				// why: the peer takes details only from its own origin
				Origin: url.origin,
				"x-assist-linked-from": resolveNodeName(),
				[TRACE_HEADER]: trace,
			},
			body: JSON.stringify({ ...values, request, host }),
			signal: AbortSignal.timeout(peerTimeoutFor(url.pathname)),
		});
		log(response.status);
		const unanswered = response.ok
			? undefined
			: unansweredByPeer(response, node);
		if (unanswered) return failed(502, unanswered);
		const body = (await response.json()) as SigninSent["body"];
		return { status: response.status, body };
	} catch (error) {
		const { cause, message } = error as Error;
		const reason = (cause as Error | undefined)?.message || message;
		log(`failed: ${reason}`);
		return failed(
			502,
			`${node} unreachable: ${reason}, so check the page in Firefox before trying again`,
		);
	}
}
