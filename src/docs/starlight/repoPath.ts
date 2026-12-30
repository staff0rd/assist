import { relative } from "node:path";

export function repoPath(repoRoot: string, path: string): string {
	return relative(repoRoot, path).replace(/\\/g, "/");
}
