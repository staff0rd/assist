export function isNoPullRequest(error: unknown): boolean {
	return error instanceof Error && error.message.includes("no pull requests");
}
