import type { z } from "zod";
import type { BrowserTool } from "./BrowserTool";
import type { ToolResult } from "./toolResult";

export function defineBrowserTool<Shape extends z.ZodRawShape>(
	name: string,
	description: string,
	inputSchema: Shape,
	handler: (args: z.infer<z.ZodObject<Shape>>) => Promise<ToolResult>,
): BrowserTool {
	return {
		name,
		description,
		inputSchema,
		handler: handler as BrowserTool["handler"],
	};
}
