import { isNoPullRequest } from "./isNoPullRequest";

/** Exits when the current branch has no PR, and rethrows any other error. */
export function exitWithoutPr(error: unknown): never {
	if (!isNoPullRequest(error)) throw error;
	console.error("Error: No pull request found for the current branch.");
	process.exit(1);
}
