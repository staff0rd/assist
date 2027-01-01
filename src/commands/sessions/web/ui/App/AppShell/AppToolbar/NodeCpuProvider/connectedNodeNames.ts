import type { NodesState } from "../../../../types";

export function connectedNodeNames(nodes: NodesState): string[] {
	const links = nodes.links.filter(({ state }) => state === "connected");
	return [nodes.local, ...links.map(({ name }) => name)];
}
