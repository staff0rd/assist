import { existsSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { expandTilde } from "../../shared/expandTilde";
import { listClones } from "../sessions/web/fromGithub/listClones";

export function resolveTargetRepo(repo: string, baseDir: string): string {
	const clone = listClones(baseDir).find((dir) => basename(dir) === repo);
	if (clone) return clone;
	const path = resolve(expandTilde(repo));
	if (repo.trim() && existsSync(join(path, ".git"))) return path;
	throw new Error(
		`Unknown repo "${repo}": no clone of that name under ${baseDir}, and ${path} is not the root of a git clone`,
	);
}
