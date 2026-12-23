import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { defineBrowserTool } from "./defineBrowserTool";
import { handleMcpMessage } from "./handleMcpMessage";

const handler = vi.fn(async ({ key }: { key: string }) => ({
	content: [{ type: "text" as const, text: `pressed ${key}` }],
}));
const tools = [
	defineBrowserTool("press", "Press a key", { key: z.string() }, handler),
];

function send(method: string, params?: Record<string, unknown>, id = 1) {
	return handleMcpMessage(
		tools,
		{ jsonrpc: "2.0", id, method, params },
		"browser",
	);
}

describe("handleMcpMessage", () => {
	it("lists tools with JSON schemas built from their zod shapes", async () => {
		const response = await send("tools/list");
		expect(response).toEqual({
			jsonrpc: "2.0",
			id: 1,
			result: {
				tools: [
					{
						name: "press",
						description: "Press a key",
						inputSchema: expect.objectContaining({
							type: "object",
							properties: { key: { type: "string" } },
							required: ["key"],
						}),
					},
				],
			},
		});
	});

	it("calls a tool with validated arguments", async () => {
		const response = await send("tools/call", {
			name: "press",
			arguments: { key: "Enter" },
		});
		expect(handler).toHaveBeenCalledWith({ key: "Enter" });
		expect(response).toMatchObject({
			result: { content: [{ type: "text", text: "pressed Enter" }] },
		});
	});

	it("returns a tool error for invalid arguments without calling the tool", async () => {
		handler.mockClear();
		const response = await send("tools/call", { name: "press", arguments: {} });
		expect(handler).not.toHaveBeenCalled();
		expect(response).toMatchObject({ result: { isError: true } });
	});

	it("echoes the client's protocol version on initialize", async () => {
		const response = await send("initialize", {
			protocolVersion: "2025-03-26",
		});
		expect(response).toMatchObject({
			result: {
				protocolVersion: "2025-03-26",
				capabilities: { tools: {} },
				serverInfo: { name: "browser" },
			},
		});
	});

	it("does not answer notifications", async () => {
		expect(
			await handleMcpMessage(
				tools,
				{ jsonrpc: "2.0", method: "notifications/initialized" },
				"browser",
			),
		).toBeUndefined();
	});

	it("reports unknown methods", async () => {
		expect(await send("resources/list")).toMatchObject({
			error: { code: -32601 },
		});
	});
});
