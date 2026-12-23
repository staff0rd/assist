import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import type { BrowserTool } from "./BrowserTool";
import { respondToMcpRequest } from "./respondToMcpRequest";

type McpToolServer = { url: string; close: () => Promise<void> };

export async function serveMcpTools(
	name: string,
	tools: BrowserTool[],
): Promise<McpToolServer> {
	const server = createServer(
		(req, res) => void respondToMcpRequest(req, res, tools, name),
	);
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const { port } = server.address() as AddressInfo;
	return {
		url: `http://127.0.0.1:${port}/mcp`,
		close: () =>
			new Promise<void>((resolve) => {
				server.closeAllConnections();
				server.close(() => resolve());
			}),
	};
}
