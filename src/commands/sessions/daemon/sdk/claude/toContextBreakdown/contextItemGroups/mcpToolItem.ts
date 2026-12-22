import type { ContextItem } from "../../../../../../../shared/ContextBreakdown";

export function mcpToolItem(
	name: string,
	tokens: number,
	serverName: string | undefined,
): ContextItem {
	if (!serverName) return { name, tokens };
	const prefix = `mcp__${serverName}__`;
	return {
		name: name.startsWith(prefix) ? name.slice(prefix.length) : name,
		tokens,
		source: serverName,
	};
}
