import { useCallback } from "react";
import { canonicalClonePath } from "../../../../canonicalClonePath";
import { LOCAL_NODE, type MergedRepo } from "../../../../mergeRepos";
import { nodeKey } from "../../../../nodeKey";
import type { RepoPick } from "./resolveSelectedNode";
import { findRepo } from "../../../../findRepo";

export function useRepoLookups(
	merged: MergedRepo[],
	localNode: string | undefined,
	pick: RepoPick & { node: string },
) {
	const { cwd: pickCwd, node: pickNode, origin: pickOrigin } = pick;
	const cloneOn = useCallback(
		(cwd: string, node: string | undefined) => {
			const key = nodeKey(node, localNode);
			const picked = canonicalClonePath(cwd) === pickCwd;
			const repo = findRepo(merged, cwd, picked ? pickNode : undefined);
			if (repo) return repo.clones[key];
			const owner = picked ? pickNode : LOCAL_NODE;
			return key === owner ? cwd : undefined;
		},
		[merged, localNode, pickCwd, pickNode],
	);
	const originOf = useCallback(
		(cwd: string) => {
			const picked = canonicalClonePath(cwd) === pickCwd;
			return (
				findRepo(merged, cwd, picked ? pickNode : undefined)?.origin ??
				(picked ? pickOrigin : undefined)
			);
		},
		[merged, pickCwd, pickNode, pickOrigin],
	);
	return { cloneOn, originOf };
}
