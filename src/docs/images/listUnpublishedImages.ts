import type { DocsImagesGit } from "./openDocsImagesGit";

type UnpublishedImage = { path: string; removed: boolean };

export function listUnpublishedImages(git: DocsImagesGit): UnpublishedImage[] {
	return git
		.run([
			"status",
			"--porcelain",
			"-z",
			"--no-renames",
			"--untracked-files=all",
			"--",
			"screenshots",
			"og.png",
		])
		.split("\0")
		.filter(Boolean)
		.map((entry) => ({
			path: entry.slice(3),
			removed: entry.slice(0, 2).includes("D"),
		}));
}
