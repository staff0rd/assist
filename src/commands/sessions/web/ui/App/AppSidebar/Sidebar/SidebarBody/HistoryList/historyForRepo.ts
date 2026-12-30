import { canonicalClonePath } from "../../../../../canonicalClonePath";
import { LOCAL_NODE } from "../../../../../mergeRepos";
import {
	repoGroupCwd,
	repoGroupKey,
	repoKeyForCwd,
} from "../../../../../repoGroupKey";
import type { HistoricalSession } from "../../../../../types";

export function historyForRepo(
	sessions: HistoricalSession[],
	cwd: string,
	node: string | undefined,
): HistoricalSession[] {
	if (!cwd) return [];
	const onNode = sessions.filter(
		(s) => (s.node ?? LOCAL_NODE) === (node ?? LOCAL_NODE),
	);
	const key = repoKeyForCwd(cwd, onNode);
	const path = canonicalClonePath(cwd);
	return onNode.filter(
		(s) => repoGroupKey(s) === key || repoGroupCwd(s) === path,
	);
}
