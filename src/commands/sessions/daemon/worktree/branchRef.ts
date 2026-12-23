import { gitOrNull } from "./git";

type BranchRef = { ref: string; local: boolean };

/** The ref holding a branch: the local one, else the one on origin. */
export async function branchRef(
	clone: string,
	branch: string,
): Promise<BranchRef | undefined> {
	const candidates = [
		{ ref: `refs/heads/${branch}`, local: true },
		{ ref: `refs/remotes/origin/${branch}`, local: false },
	];
	for (const candidate of candidates)
		if (
			await gitOrNull(clone, ["show-ref", "--verify", "--hash", candidate.ref])
		)
			return candidate;
	return undefined;
}
