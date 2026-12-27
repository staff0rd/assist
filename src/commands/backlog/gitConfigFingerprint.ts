import { statSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { findRepoRoot } from "../../shared/findRepoRoot";
import { readGitLink } from "../../shared/readGitLink";

/**
 * Identify the current contents of the git config that holds `cwd`'s remotes,
 * without running git. Null when that config cannot be read from this process.
 */
export function gitConfigFingerprint(cwd: string): string | null {
	// why: a Windows path seen from WSL is not absolute here, and walking it up would end at this process's own folder
	if (!isAbsolute(cwd)) return null;
	const root = findRepoRoot(cwd);
	if (!root) return null;
	const link = readGitLink(root);
	const gitDir = link ? (link.commonDir ?? link.gitDir) : join(root, ".git");
	const file = join(gitDir, "config");
	try {
		// why: git replaces the file on every write, so the inode catches a same-size edit within one mtime tick
		const { ino, mtimeMs, size } = statSync(file);
		return `${file}:${ino}:${mtimeMs}:${size}`;
	} catch {
		return null;
	}
}
