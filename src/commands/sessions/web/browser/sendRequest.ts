import type {
	BrowserRelayRequest,
	BrowserRequest,
	RaiseOffer,
	WindowOwner,
} from "../../../extension/browserLink/types";

export function sendRequest(
	{ ws }: { ws: { send: (data: string) => void } },
	id: string,
	request: BrowserRequest & { owner?: WindowOwner },
	raise: RaiseOffer | undefined,
): void {
	const message: BrowserRelayRequest = {
		...request,
		type: "request",
		id,
		raise,
	};
	ws.send(JSON.stringify(message));
}
