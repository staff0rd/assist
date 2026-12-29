import type { IncomingMessage, ServerResponse } from "node:http";
import { forwardToPeer } from "../forwardToPeer";
import { refusesSigninOrigin } from "./refusesSigninOrigin";

/** Passes sign-in details on to the node whose web server holds the request, without reading them. */
export async function forwardSigninToPeer(
	req: IncomingMessage,
	res: ServerResponse,
	node: string,
	url: URL,
): Promise<void> {
	if (refusesSigninOrigin(req, res)) return;
	await forwardToPeer(req, res, node, url, {
		// why: the peer takes details only from its own origin, and the page's origin is checked above
		headers: { origin: url.origin },
		advice: ", so check the page in Firefox before trying again",
	});
}
