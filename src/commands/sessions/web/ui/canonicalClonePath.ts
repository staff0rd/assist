/** `git worktree list` prints Windows paths with forward slashes, so one clone can arrive in two spellings. */
export function canonicalClonePath(cwd: string): string {
	return /^[a-z]:[\\/]/i.test(cwd) ? cwd.replaceAll("/", "\\") : cwd;
}
