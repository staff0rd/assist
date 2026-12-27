/** Remotes for one repo can differ only in case between clones. */
export function originMergeKey(origin: string): string {
	return origin.toLowerCase();
}
