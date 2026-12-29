import type { NodesState } from "../../../../../../../types";

export function isOffline(nodes: NodesState, name: string): boolean {
	return (
		name !== nodes.local &&
		nodes.links.find((link) => link.name === name)?.state !== "connected"
	);
}
