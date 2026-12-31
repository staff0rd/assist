import { tryGit } from "../../shared/tryGit";

export function mergeInProgress(cwd = process.cwd()): boolean {
	return (
		tryGit("-C", cwd, "rev-parse", "-q", "--verify", "MERGE_HEAD") !== null
	);
}
