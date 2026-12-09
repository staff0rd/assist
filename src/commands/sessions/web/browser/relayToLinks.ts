import {
	type BrowserRelayReply,
	type BrowserRequest,
	NO_MATCHING_TAB,
} from "../../../extension/browserLink/types";

export async function relayToLinks<L>(
	links: L[],
	request: BrowserRequest,
	ask: (link: L) => Promise<BrowserRelayReply>,
): Promise<BrowserRelayReply> {
	const [first, ...rest] = links;
	let reply = await ask(first);
	for (const link of "url" in request && request.url ? rest : []) {
		if (reply.ok || !reply.error.startsWith(NO_MATCHING_TAB)) break;
		reply = await ask(link);
	}
	return reply;
}
