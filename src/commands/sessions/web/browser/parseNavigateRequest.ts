import { navigateTarget } from "../../../extension/browserLink/navigateTarget";
import type { BrowserRequest } from "../../../extension/browserLink/types";

export function parseNavigateRequest(
	url: string | undefined,
	target: unknown,
): BrowserRequest | undefined {
	const to = typeof target === "string" ? navigateTarget(target) : undefined;
	return to ? { op: "navigate", url, to } : undefined;
}
