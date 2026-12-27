import { rmSync } from "node:fs";
import { join } from "node:path";
import { listCommitImages } from "./listCommitImages";
import { listUnpublishedImages } from "./listUnpublishedImages";
import type { DocsImagesGit } from "./openDocsImagesGit";

export function switchToCommit(
	git: DocsImagesGit,
	from: string | undefined,
	to: string,
): string[] {
	const kept = new Set(listUnpublishedImages(git).map(({ path }) => path));
	const before = from ? listCommitImages(git, from) : new Map<string, string>();
	const after = listCommitImages(git, to);
	const write = [...after].flatMap(([path, blob]) =>
		blob !== before.get(path) && !kept.has(path) ? [path] : [],
	);
	const remove = [...before.keys()].filter(
		(path) => !after.has(path) && !kept.has(path),
	);

	const indexFile = join(git.gitDir, "index.next");
	git.run(["read-tree", to], { indexFile });
	git.run(["checkout-index", "-f", "-z", "--stdin"], {
		indexFile,
		input: write.map((path) => `${path}\0`).join(""),
	});
	rmSync(indexFile, { force: true });
	for (const path of remove) rmSync(join(git.publicDir, path), { force: true });
	git.run(["read-tree", to]);
	git.run(["update-ref", "HEAD", to]);
	return listUnpublishedImages(git).map(({ path }) => path);
}
