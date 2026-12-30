import { execFileSync } from "node:child_process";
import { repoPath } from "./repoPath";

export function readHeadSource(
	repoRoot: string,
	path: string,
): string | undefined {
	try {
		return execFileSync("git", ["show", `HEAD:${repoPath(repoRoot, path)}`], {
			cwd: repoRoot,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		});
	} catch {
		return undefined;
	}
}
