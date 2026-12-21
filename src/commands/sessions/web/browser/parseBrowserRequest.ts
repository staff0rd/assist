import { parseDoing } from "../../../extension/browserLink/parseDoing";
import type {
	BrowserOp,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import { parseOpRequest } from "./parseOpRequest";

const UNDESCRIBED_OPS: BrowserOp[] = ["status", "tabs"];

function showsNoShade(request: BrowserRequest): boolean {
	return (
		UNDESCRIBED_OPS.includes(request.op) ||
		(request.op === "console" && request.all === true)
	);
}

export function parseBrowserRequest(body: unknown): BrowserRequest | undefined {
	const fields = (body ?? {}) as Record<string, unknown>;
	const request = parseOpRequest(fields);
	if (!request || showsNoShade(request)) return request;
	const doing = parseDoing(fields.doing);
	return doing ? { ...request, doing } : undefined;
}
