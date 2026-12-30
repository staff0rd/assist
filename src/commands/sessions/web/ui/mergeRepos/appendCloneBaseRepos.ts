import type { CloneBaseRepo } from "../../../shared/CloneBaseRepo";
import type { HistoricalSession } from "../types";
import { canonicalClonePath } from "../canonicalClonePath";
import { originMergeKey } from "./originMergeKey";

type Repo = { key: string; origin?: string; clones: Record<string, string> };

function repoName(cwd: string): string {
	return cwd.split(/[\\/]/).filter(Boolean).pop() ?? cwd;
}

function knownCwds(
	byKey: Map<string, Repo>,
	history: HistoricalSession[],
	node: string,
): Set<string> {
	const known = new Set<string>();
	for (const s of history) {
		if (s.cwdMissing) continue;
		if (s.cwd) known.add(canonicalClonePath(s.cwd));
		if (s.repoGroup?.clone) known.add(canonicalClonePath(s.repoGroup.clone));
	}
	for (const repo of byKey.values()) {
		const clone = repo.clones[node];
		if (clone) known.add(clone);
	}
	return known;
}

export function appendCloneBaseRepos(
	byKey: Map<string, Repo>,
	historyByNode: Map<string, HistoricalSession[]>,
	cloneBaseRepos: CloneBaseRepo[],
	localNode: string,
): void {
	const knownByNode = new Map<string, Set<string>>();
	const sorted = [...cloneBaseRepos].sort((a, b) =>
		repoName(a.cwd).localeCompare(repoName(b.cwd)),
	);
	for (const { cwd, origin, node = localNode } of sorted) {
		const known =
			knownByNode.get(node) ??
			knownCwds(byKey, historyByNode.get(node) ?? [], node);
		knownByNode.set(node, known);
		if (known.has(cwd)) continue;
		known.add(cwd);
		const mergeKey = origin ? originMergeKey(origin) : cwd;
		const repo = byKey.get(mergeKey) ?? {
			key: origin || cwd,
			origin: origin || undefined,
			clones: {},
		};
		repo.clones[node] ??= cwd;
		byKey.set(mergeKey, repo);
	}
}
