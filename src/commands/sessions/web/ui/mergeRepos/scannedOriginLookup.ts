import type { CloneBaseRepo } from "../../../shared/CloneBaseRepo";

export function scannedOriginLookup(
	cloneBaseRepos: CloneBaseRepo[],
	localNode: string,
): (node: string, cwd: string) => string | undefined {
	const byNode = new Map<string, Map<string, string | undefined>>();
	for (const { cwd, origin, node = localNode } of cloneBaseRepos) {
		const origins = byNode.get(node) ?? new Map<string, string | undefined>();
		byNode.set(node, origins.set(cwd, origin));
	}
	return (node, cwd) => byNode.get(node)?.get(cwd);
}
