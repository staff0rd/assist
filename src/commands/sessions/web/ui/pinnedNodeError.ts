export function pinnedNodeError(node: string, reason: string): string {
	return `${node} unavailable: ${reason}. This repo only runs on ${node}.`;
}
