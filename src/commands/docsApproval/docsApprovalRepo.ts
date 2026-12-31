import { realpathSync } from "node:fs";
import { resolve } from "node:path";
import { runGit } from "./runGit";

export function docsApprovalRepo(root: string): string {
	const dir = runGit(["rev-parse", "--git-common-dir"], { cwd: root });
	return realpathSync(resolve(root, dir.replace(/\r?\n$/, "")));
}
