import type { IncomingMessage, ServerResponse } from "node:http";
import type { BrowserTool } from "./BrowserTool";
import { handleMcpMessage } from "./handleMcpMessage";
import { readBody } from "./readBody";

function sendJson(res: ServerResponse, status: number, body: unknown): void {
	res.writeHead(status, { "content-type": "application/json" });
	res.end(JSON.stringify(body));
}

export async function respondToMcpRequest(
	req: IncomingMessage,
	res: ServerResponse,
	tools: BrowserTool[],
	name: string,
): Promise<void> {
	if (req.method !== "POST") {
		res.writeHead(req.method === "DELETE" ? 200 : 405).end();
		return;
	}
	try {
		const body = JSON.parse(await readBody(req));
		const batch = Array.isArray(body);
		const responses = (
			await Promise.all(
				(batch ? body : [body]).map((m) => handleMcpMessage(tools, m, name)),
			)
		).filter(Boolean);
		if (responses.length === 0) res.writeHead(202).end();
		else sendJson(res, 200, batch ? responses : responses[0]);
	} catch (error) {
		sendJson(res, 400, {
			jsonrpc: "2.0",
			id: null,
			error: { code: -32700, message: String(error) },
		});
	}
}
