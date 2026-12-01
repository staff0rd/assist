import { navigateTarget } from "../../../extension/browserLink/navigateTarget";
import type { TabsRequest } from "../../../extension/browserLink/types";

export function parseTabsRequest(
	fields: Record<string, unknown>,
): TabsRequest | undefined {
	const { action, to, tabId } = fields;
	if (action === "list") return { op: "tabs", action };
	if (action === "open") {
		const target = typeof to === "string" ? navigateTarget(to) : undefined;
		return target && target !== "back" && target !== "forward"
			? { op: "tabs", action, to: target }
			: undefined;
	}
	if (action !== "close" && action !== "focus") return undefined;
	return typeof tabId === "number" && Number.isInteger(tabId) && tabId >= 0
		? { op: "tabs", action, tabId }
		: undefined;
}
