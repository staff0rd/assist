import type { BrowserRequest } from "../../../extension/browserLink/types";
import { parseActionRequest } from "./parseActionRequest";
import { parseNavigateRequest } from "./parseNavigateRequest";
import { parseTabsRequest } from "./parseTabsRequest";
import { parseConsoleRequest } from "./parseConsoleRequest";

export function parseBrowserRequest(body: unknown): BrowserRequest | undefined {
	const fields = (body ?? {}) as Record<string, unknown>;
	const { op, url, selector, text, code, interactive } = fields;
	if (!optionalString(url)) return undefined;
	if (op === "status" || op === "snapshot" || op === "screenshot")
		return { op, url };
	if (op === "tabs") return parseTabsRequest(fields);
	if (op === "find")
		return typeof fields.query === "string" && fields.query.trim()
			? { op, url, query: fields.query }
			: undefined;
	if (op === "console") return parseConsoleRequest(url, fields);
	if (op === "click" || op === "type") return parseActionRequest(url, fields);
	if (op === "navigate") return parseNavigateRequest(url, fields.to);
	if (op === "read")
		return interactive === undefined || typeof interactive === "boolean"
			? { op, url, interactive }
			: undefined;
	if (op === "run")
		return typeof code === "string" && code.trim()
			? { op, url, code }
			: undefined;
	if (op !== "inspect") return undefined;
	if (typeof selector === "string" && selector) return { op, url, selector };
	if (typeof text === "string" && text) return { op, url, text };
	return undefined;
}

function optionalString(value: unknown): value is string | undefined {
	return value === undefined || typeof value === "string";
}
