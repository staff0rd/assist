import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import type { DocsImagesGit } from "./openDocsImagesGit";

function identityArgs(repoRoot: string): string[] {
	return ["user.name", "user.email"].flatMap((key) => {
		try {
			const value = execFileSync("git", ["config", key], {
				cwd: repoRoot,
				encoding: "utf8",
				stdio: "pipe",
			}).trim();
			return value ? ["-c", `${key}=${value}`] : [];
		} catch {
			return [];
		}
	});
}

export function commitImages(
	git: DocsImagesGit,
	repoRoot: string,
	parent: string,
	paths: string[],
): string {
	const indexFile = join(git.gitDir, "index.publish");
	try {
		git.run(["read-tree", parent], { indexFile });
		git.run(["update-index", "--add", "--remove", "-z", "--stdin"], {
			indexFile,
			input: paths.map((path) => `${path}\0`).join(""),
		});
		const tree = git.run(["write-tree"], { indexFile }).trim();
		if (tree === git.run(["rev-parse", `${parent}^{tree}`]).trim())
			return parent;
		return git
			.run([
				...identityArgs(repoRoot),
				"commit-tree",
				tree,
				"-p",
				parent,
				"-m",
				"Update docs images",
			])
			.trim();
	} finally {
		rmSync(indexFile, { force: true });
	}
}
