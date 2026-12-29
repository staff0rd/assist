import type { IncomingMessage, ServerResponse } from "node:http";
import { TRACE_HEADER } from "../shared/newTraceId";
import { isQuietPoll } from "./isQuietPoll";

const LINKED_FROM_HEADER = "x-assist-linked-from";

export function logLinkedRequest(
	req: IncomingMessage,
	res: ServerResponse,
): void {
	const started = Date.now();
	const from = req.headers[LINKED_FROM_HEADER];
	const trace = req.headers[TRACE_HEADER] ?? "none";
	const path = new URL(req.url ?? "/", "http://localhost").pathname;
	res.once("finish", () => {
		if (isQuietPoll(path, res.statusCode)) return;
		console.log(
			`link-from ${from} http: ${req.method} ${path} trace=${trace} -> ${res.statusCode} (${Date.now() - started}ms)`,
		);
	});
}
