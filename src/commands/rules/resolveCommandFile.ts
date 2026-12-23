import { statSync } from "node:fs";
import path from "node:path";
import { findRepoRoot } from "../../shared/findRepoRoot";

function isFile(file: string): boolean {
	return statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
}

export function resolveCommandFile(
	file: string,
	cwd: string,
): { ok: true; file: string } | { ok: false; error: string } {
	const root = findRepoRoot(cwd) ?? cwd;
	const resolved = [path.resolve(cwd, file), path.resolve(root, file)].find(
		isFile,
	);
	if (!resolved) return { ok: false, error: `${file} does not exist` };
	const relative = path.relative(root, resolved);
	const directories = relative.split(path.sep).slice(0, -1);
	if (path.isAbsolute(relative) || directories[0] === "..")
		return { ok: false, error: `${file} is outside this repo` };
	if (
		!resolved.endsWith(".md") ||
		!directories.some((d) => d === "commands" || d === "skills")
	)
		return {
			ok: false,
			error: `${file} is not a command or skill file (a .md under a commands or skills directory)`,
		};
	return { ok: true, file: resolved };
}
