import { existsSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { readGitLink } from "./readGitLink";

type LinkedWorktree = { root: string; clone: string };

export function linkedWorktree(dir: string): LinkedWorktree | null {
	const root = findGitLink(dir);
	if (!root) return null;
	const commonDir = readGitLink(root)?.commonDir;
	if (!commonDir || basename(commonDir) !== ".git") return null;
	const clone = dirname(commonDir);
	return existsSync(clone) ? { root, clone } : null;
}

function findGitLink(dir: string): string | null {
	let current = resolve(dir);
	while (current !== dirname(current)) {
		const entry = join(current, ".git");
		if (existsSync(entry)) return isFile(entry) ? current : null;
		current = dirname(current);
	}
	return null;
}

function isFile(path: string): boolean {
	try {
		return statSync(path).isFile();
	} catch {
		return false;
	}
}
