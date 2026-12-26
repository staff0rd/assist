import { navigateTarget } from "../../../extension/browserLink/navigateTarget";
import type {
	TabLogin,
	TabsRequest,
} from "../../../extension/browserLink/types";

function parseLogin(value: unknown): TabLogin | undefined {
	const { name, itemId } = (value ?? {}) as Record<string, unknown>;
	return typeof name === "string" &&
		name &&
		typeof itemId === "string" &&
		itemId
		? { name, itemId }
		: undefined;
}

export function parseTabsRequest(
	fields: Record<string, unknown>,
): TabsRequest | undefined {
	const { action, to, tabId, cookieStoreId } = fields;
	if (action === "list") return { op: "tabs", action };
	if (action === "open" || action === "open-login") {
		const target = typeof to === "string" ? navigateTarget(to) : undefined;
		if (!target || target === "back" || target === "forward") return undefined;
		if (action === "open") return { op: "tabs", action, to: target };
		const login = parseLogin(fields.login);
		return login && { op: "tabs", action, to: target, login };
	}
	if (action === "remove-login")
		return typeof cookieStoreId === "string" && cookieStoreId
			? { op: "tabs", action, cookieStoreId }
			: undefined;
	if (action !== "close" && action !== "focus") return undefined;
	return typeof tabId === "number" && Number.isInteger(tabId) && tabId >= 0
		? { op: "tabs", action, tabId }
		: undefined;
}
