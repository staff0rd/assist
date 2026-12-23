import type { BrowserIdentity } from "./types";

export function describeBrowser({
	id,
	name,
	agentProfile,
}: BrowserIdentity): string {
	const agent = agentProfile ? `, agent profile ${agentProfile}` : "";
	return `${name} (id ${id}${agent})`;
}
