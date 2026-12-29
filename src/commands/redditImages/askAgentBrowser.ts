import { requestBrowser } from "../browser/requestBrowser";
import type {
	BrowserOp,
	BrowserRequest,
	ProbeResults,
} from "../extension/browserLink/types";
import { CollectionStopError } from "./CollectionStopError";
import type { snapshotReasons } from "./pageFailure";

function browserReason(message: string): (typeof snapshotReasons)[number] {
	// why: a raw message can carry page addresses, so only its kind is kept
	if (/\bnot connected\b/.test(message))
		return "the agent browser is not connected";
	if (message.startsWith("assist web server unreachable"))
		return "the assist web server is unreachable";
	if (/^the assist web server at \S+ did not answer/.test(message))
		return "the assist web server did not answer";
	if (/^the assist web server at \S+ refused the request/.test(message))
		return "the assist web server refused the request";
	if (message.startsWith("the tab crashed")) return "the tab crashed";
	return "agent browser request failed";
}

/** Sends one request to the agent browser. Unlike `requestTab`, a failure is thrown rather than ending the process. */
export async function askAgentBrowser<O extends BrowserOp>(
	server: string,
	request: BrowserRequest & { op: O },
): Promise<{ tabUrl: string } & ProbeResults[O]> {
	const reply = await requestBrowser<O>({ server }, request).catch(
		(error: Error) => {
			throw new CollectionStopError(
				"browser-unavailable",
				browserReason(error.message),
				"url" in request ? request.url : undefined,
			);
		},
	);
	if (!reply.ok)
		throw new CollectionStopError(
			"browser-unavailable",
			browserReason(reply.error),
			reply.tabUrl ?? ("url" in request ? request.url : undefined),
		);
	return reply.result;
}
