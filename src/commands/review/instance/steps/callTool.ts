import { z } from "zod";
import type { BrowserTool } from "./BrowserTool";
import type { ToolResult } from "./toolResult";

export async function callTool(
	tools: BrowserTool[],
	params: Record<string, unknown> = {},
): Promise<ToolResult> {
	const found = tools.find((t) => t.name === params.name);
	if (!found)
		return {
			content: [{ type: "text", text: `Unknown tool ${String(params.name)}` }],
			isError: true,
		};
	const args = z.object(found.inputSchema).safeParse(params.arguments ?? {});
	if (!args.success)
		return {
			content: [{ type: "text", text: args.error.message }],
			isError: true,
		};
	return found.handler(args.data);
}
