import { minimatch } from "minimatch";

export function matchesDocsGlobs(path: string, globs: string[]): boolean {
	return globs.some((glob) =>
		minimatch(path, glob, { dot: true, nonegate: true, nocomment: true }),
	);
}
