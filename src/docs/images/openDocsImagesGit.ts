import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

type GitOptions = { input?: string; indexFile?: string };

export type DocsImagesGit = {
	gitDir: string;
	publicDir: string;
	run: (args: string[], options?: GitOptions) => string;
};

export function openDocsImagesGit(repoRoot: string): DocsImagesGit {
	const gitDir = resolve(
		repoRoot,
		execFileSync("git", ["rev-parse", "--git-path", "assist-docs"], {
			cwd: repoRoot,
			encoding: "utf8",
		}).trim(),
	);
	const publicDir = join(repoRoot, "docs/public");
	mkdirSync(publicDir, { recursive: true });
	const run = (args: string[], { input, indexFile }: GitOptions = {}) =>
		execFileSync(
			"git",
			["-c", "core.autocrlf=false", "-c", "core.excludesFile=", ...args],
			{
				cwd: publicDir,
				encoding: "utf8",
				input: input ?? "",
				stdio: "pipe",
				env: {
					...process.env,
					GIT_DIR: gitDir,
					GIT_WORK_TREE: publicDir,
					GIT_INDEX_FILE: indexFile ?? join(gitDir, "index"),
					GIT_TERMINAL_PROMPT: "0",
				},
			},
		);
	if (!existsSync(join(gitDir, "HEAD"))) run(["init", "-q"]);
	return { gitDir, publicDir, run };
}
