import type { NodesState } from "../../../types";

export function describeNode(nodes: NodesState, name: string): string {
	if (name === nodes.local) return "this machine";
	const link = nodes.links.find((l) => l.name === name);
	if (!link) return "";
	return link.error ? `${link.state}: ${link.error}` : link.state;
}
