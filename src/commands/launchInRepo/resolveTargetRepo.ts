import { existsSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { expandTilde } from "../../shared/expandTilde";
import { gitSyncOrNull } from "../sessions/daemon/worktree/git";
import { listClones } from "../sessions/web/fromGithub/listClones";

function currentCheckoutRoot(path: string): string | null {
	if (!existsSync(path)) return null;
	const root = gitSyncOrNull(path, ["rev-parse", "--show-toplevel"]);
	const here = gitSyncOrNull(process.cwd(), ["rev-parse", "--show-toplevel"]);
	return root && root === here ? root : null;
}

export function resolveTargetRepo(repo: string, baseDir: string): string {
	const clone = listClones(baseDir).find((dir) => basename(dir) === repo);
	if (clone) return clone;
	const path = resolve(expandTilde(repo));
	if (repo.trim()) {
		if (existsSync(join(path, ".git"))) return path;
		const current = currentCheckoutRoot(path);
		if (current) return current;
	}
	throw new Error(
		`Unknown repo "${repo}": no clone of that name under ${baseDir}, and ${path} is neither the root of a git clone nor inside the current checkout`,
	);
}
