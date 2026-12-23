import { z } from "zod";
import type { BrowserTool } from "./BrowserTool";

export function listTools(tools: BrowserTool[]) {
	return {
		tools: tools.map((t) => {
			const { $schema: _schema, ...inputSchema } = z.toJSONSchema(
				z.object(t.inputSchema),
			);
			return { name: t.name, description: t.description, inputSchema };
		}),
	};
}
