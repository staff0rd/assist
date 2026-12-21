import { parseDoing } from "../../../extension/browserLink/parseDoing";
import type {
	BrowserOp,
	BrowserRequest,
} from "../../../extension/browserLink/types";
import { parseOpRequest } from "./parseOpRequest";

const DESCRIBED_OPS: BrowserOp[] = [
	"read",
	"find",
	"snapshot",
	"inspect",
	"click",
	"type",
	"run",
];

export function parseBrowserRequest(body: unknown): BrowserRequest | undefined {
	const fields = (body ?? {}) as Record<string, unknown>;
	const request = parseOpRequest(fields);
	if (!request || !DESCRIBED_OPS.includes(request.op)) return request;
	const doing = parseDoing(fields.doing);
	return doing ? { ...request, doing } : undefined;
}
