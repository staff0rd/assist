import type { BrowserRequest } from "../../../extension/browserLink/types";

export function parseInspectRequest(
	url: string | undefined,
	{ selector, text }: Record<string, unknown>,
): BrowserRequest | undefined {
	if (typeof selector === "string" && selector)
		return { op: "inspect", url, selector };
	if (typeof text === "string" && text) return { op: "inspect", url, text };
	return undefined;
}
