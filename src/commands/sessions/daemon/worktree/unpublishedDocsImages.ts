import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { unpublishedImagesArgs } from "../../../../docs/images/unpublishedImagesArgs";
import type { GitResult } from "./git";

export function* unpublishedDocsImages(
	cwd: string,
): Generator<string[], boolean, GitResult> {
	const publicDir = join(cwd, "docs/public");
	if (!existsSync(publicDir)) return false;
	const path = yield ["rev-parse", "--git-path", "assist-docs"];
	if (!path.ok) return false;
	const gitDir = resolve(cwd, path.out);
	if (!existsSync(join(gitDir, "HEAD"))) return false;
	const status = yield [
		"-C",
		publicDir,
		`--git-dir=${gitDir}`,
		`--work-tree=${publicDir}`,
		...unpublishedImagesArgs,
	];
	return !status.ok || status.out !== "";
}
