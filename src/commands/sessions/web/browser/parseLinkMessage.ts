import type { BrowserLinkMessage } from "../../../extension/browserLink/types";

export function parseLinkMessage(raw: unknown): BrowserLinkMessage | undefined {
	try {
		return JSON.parse(String(raw)) as BrowserLinkMessage;
	} catch {
		return undefined;
	}
}
