import type { z } from "zod";
import type { ToolResult } from "./toolResult";

export type BrowserTool = {
	name: string;
	description: string;
	inputSchema: z.ZodRawShape;
	handler: (args: Record<string, unknown>) => Promise<ToolResult>;
};
