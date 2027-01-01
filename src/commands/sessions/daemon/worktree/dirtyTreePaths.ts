import { gitSync } from "./git";

type DirtyPath = { path: string; tracked: boolean };

export function dirtyTreePaths(worktreePath: string): DirtyPath[] | null {
	let out: string;
	try {
		out = gitSync(worktreePath, [
			"status",
			"--porcelain=v1",
			"-z",
			"--untracked-files=all",
		]);
	} catch {
		return null;
	}
	const entries = out.split("\0").filter(Boolean);
	const paths: DirtyPath[] = [];
	for (let i = 0; i < entries.length; i++) {
		const code = entries[i].slice(0, 2);
		paths.push({ path: entries[i].slice(3), tracked: code !== "??" });
		// Renames and copies carry their source path as the next NUL-separated entry.
		if (code.includes("R") || code.includes("C")) i++;
	}
	return paths;
}
