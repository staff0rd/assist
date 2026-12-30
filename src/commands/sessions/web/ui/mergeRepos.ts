import type { CloneBaseRepo } from "../../shared/CloneBaseRepo";
import { canonicalClonePath } from "./canonicalClonePath";
import { repoKeyForCwd } from "./repoGroupKey";
import type { HistoricalSession } from "./types";
import { appendCloneBaseRepos } from "./mergeRepos/appendCloneBaseRepos";
import { historyByNode } from "./mergeRepos/historyByNode";
import { originMergeKey } from "./mergeRepos/originMergeKey";
import { scannedOriginLookup } from "./mergeRepos/scannedOriginLookup";
import { uniqueRepos } from "./mergeRepos/uniqueRepos";

export const LOCAL_NODE = "";

export type MergedRepo = {
	key: string;
	origin?: string;
	clones: Record<string, string>;
};

export function mergeRepos(
	currentCwd: string,
	history: HistoricalSession[],
	cloneBaseRepos: CloneBaseRepo[] = [],
): MergedRepo[] {
	const byKey = new Map<string, MergedRepo>();
	const byNode = historyByNode(history, LOCAL_NODE);
	const scanned = cloneBaseRepos.map((repo) => ({
		...repo,
		cwd: canonicalClonePath(repo.cwd),
	}));
	const originOf = scannedOriginLookup(scanned, LOCAL_NODE);
	for (const [node, sessions] of byNode) {
		const nodeCwd = node === LOCAL_NODE ? canonicalClonePath(currentCwd) : "";
		for (const cwd of uniqueRepos(nodeCwd, sessions)) {
			const grouped = repoKeyForCwd(cwd, sessions);
			const key = grouped === cwd ? originOf(node, cwd) || cwd : grouped;
			const mergeKey = key === cwd ? cwd : originMergeKey(key);
			const repo = byKey.get(mergeKey) ?? {
				key,
				origin: key === cwd ? undefined : key,
				clones: {},
			};
			repo.clones[node] ??= cwd;
			byKey.set(mergeKey, repo);
		}
	}
	appendCloneBaseRepos(byKey, byNode, scanned, LOCAL_NODE);
	return [...byKey.values()];
}

export function preferredClone(repo: MergedRepo, node: string): string {
	return (
		repo.clones[node] ??
		repo.clones[LOCAL_NODE] ??
		Object.values(repo.clones)[0]
	);
}
