import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

export function findRepoRoot(dir: string): string | undefined {
	try {
		// why: --show-toplevel resolves symlinks, so page paths would not start with it
		const up = execFileSync("git", ["rev-parse", "--show-cdup"], {
			cwd: dir,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		});
		return resolve(dir, up.trim());
	} catch {
		return undefined;
	}
}
