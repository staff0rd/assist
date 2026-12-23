import type { BrowserTool } from "./BrowserTool";
import { listTools } from "./listTools";
import { callTool } from "./callTool";

type JsonRpcRequest = {
	jsonrpc: "2.0";
	id?: string | number;
	method: string;
	params?: Record<string, unknown>;
};

type JsonRpcResponse = {
	jsonrpc: "2.0";
	id: string | number;
} & ({ result: unknown } | { error: { code: number; message: string } });

const PROTOCOL_VERSION = "2025-06-18";

async function resultFor(
	tools: BrowserTool[],
	request: JsonRpcRequest,
	serverName: string,
): Promise<unknown> {
	switch (request.method) {
		case "initialize":
			return {
				protocolVersion: request.params?.protocolVersion ?? PROTOCOL_VERSION,
				capabilities: { tools: {} },
				serverInfo: { name: serverName, version: "1.0.0" },
			};
		case "ping":
			return {};
		case "tools/list":
			return listTools(tools);
		case "tools/call":
			return callTool(tools, request.params);
		default:
			return undefined;
	}
}

/* why: a minimal MCP JSON-RPC handler over plain JSON responses, enough for
 * Codex to list and call the in-process Playwright tools. */
export async function handleMcpMessage(
	tools: BrowserTool[],
	request: JsonRpcRequest,
	serverName: string,
): Promise<JsonRpcResponse | undefined> {
	if (request.id === undefined) return undefined;
	const result = await resultFor(tools, request, serverName);
	if (result === undefined)
		return {
			jsonrpc: "2.0",
			id: request.id,
			error: { code: -32601, message: `Method not found: ${request.method}` },
		};
	return { jsonrpc: "2.0", id: request.id, result };
}
