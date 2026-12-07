export type PackState = { version: string; hash: string; build: number };

export function nextBuildNumber(
	previous: PackState | undefined,
	version: string,
	hash: string,
): number {
	if (previous?.version !== version) return 1;
	return previous.hash === hash ? previous.build : previous.build + 1;
}
