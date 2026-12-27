import { parseDoing } from "../../../extension/browserLink/parseDoing";
import type { BrowserRequest } from "../../../extension/browserLink/types";
import { parseOpRequest } from "./parseOpRequest";

function showsNoShade(request: BrowserRequest): boolean {
	if (request.op === "tabs")
		return ["list", "close", "remove-login"].includes(request.action);
	return (
		request.op === "status" ||
		(request.op === "console" && request.all === true)
	);
}

export function parseBrowserRequest(body: unknown): BrowserRequest | undefined {
	const fields = (body ?? {}) as Record<string, unknown>;
	const request = parseOpRequest(fields);
	if (!request || showsNoShade(request)) return request;
	const doing = parseDoing(fields.doing);
	if (!doing) return undefined;
	return fields.untilAnswered === true
		? { ...request, doing, untilAnswered: true }
		: { ...request, doing };
}
