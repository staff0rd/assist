import type { BrowserRequest } from "../../../extension/browserLink/types";
import { parseActionRequest } from "./parseActionRequest";
import { parseConsoleRequest } from "./parseConsoleRequest";
import { parseInspectRequest } from "./parseInspectRequest";
import { parseNavigateRequest } from "./parseNavigateRequest";
import { parseReadRequest } from "./parseReadRequest";
import { parseSigninFormRequest } from "./parseSigninFormRequest";
import { parseSigninRequest } from "./parseSigninRequest";
import { parseTabsRequest } from "./parseTabsRequest";
import { parseUploadRequest } from "./parseUploadRequest";

const PLAIN_OPS = ["status", "snapshot", "screenshot"] as const;

export function parseOpRequest(
	fields: Record<string, unknown>,
): BrowserRequest | undefined {
	const { op, url, code } = fields;
	if (!optionalString(url)) return undefined;
	const plain = PLAIN_OPS.find((known) => known === op);
	if (plain) return { op: plain, url };
	if (op === "tabs") return parseTabsRequest(fields);
	if (op === "find")
		return typeof fields.query === "string" && fields.query.trim()
			? { op, url, query: fields.query }
			: undefined;
	if (op === "console") return parseConsoleRequest(url, fields);
	if (op === "click" || op === "type") return parseActionRequest(url, fields);
	if (op === "upload") return parseUploadRequest(url, fields);
	if (op === "signin") return parseSigninRequest(url, fields);
	if (op === "signin-form") return parseSigninFormRequest(url, fields);
	if (op === "navigate") return parseNavigateRequest(url, fields.to);
	if (op === "read") return parseReadRequest(url, fields);
	if (op === "run")
		return typeof code === "string" && code.trim()
			? { op, url, code }
			: undefined;
	return op === "inspect" ? parseInspectRequest(url, fields) : undefined;
}

function optionalString(value: unknown): value is string | undefined {
	return value === undefined || typeof value === "string";
}
