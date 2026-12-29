import type { IncomingMessage } from "node:http";

const LINKED_FROM_HEADER = "x-assist-linked-from";

export function arrivedOverLink(req: IncomingMessage): boolean {
	return Boolean(req.headers[LINKED_FROM_HEADER]);
}
