import type { HistoricalSession } from "../types";

export function historyByNode(
	history: HistoricalSession[],
	localNode: string,
): Map<string, HistoricalSession[]> {
	const byNode = new Map<string, HistoricalSession[]>([[localNode, []]]);
	for (const session of history) {
		const node = session.node ?? localNode;
		byNode.set(node, [...(byNode.get(node) ?? []), session]);
	}
	return byNode;
}
