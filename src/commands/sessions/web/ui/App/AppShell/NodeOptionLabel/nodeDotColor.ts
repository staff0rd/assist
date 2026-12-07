import type { NodesState } from "../../../types";
import { nodeStateColor } from "./nodeStateColor";

export function nodeDotColor(nodes: NodesState, name: string): string {
	if (name === nodes.local) return nodeStateColor(undefined);
	const link = nodes.links.find((l) => l.name === name);
	return nodeStateColor(link?.state ?? "disconnected");
}
