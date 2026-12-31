import { execFileSync } from "node:child_process";

export function runGit(
	args: string[],
	{
		cwd,
		input,
		indexFile,
	}: { cwd?: string; input?: string; indexFile?: string } = {},
): string {
	return execFileSync("git", args, {
		cwd,
		input,
		encoding: "utf8",
		env: indexFile
			? { ...process.env, GIT_INDEX_FILE: indexFile }
			: process.env,
		maxBuffer: 256 * 1024 * 1024,
		stdio: ["pipe", "pipe", "pipe"],
	});
}
