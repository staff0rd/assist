import type { DocsImagesGit } from "./openDocsImagesGit";

export function listCommitImages(
	git: DocsImagesGit,
	commit: string,
): Map<string, string> {
	const images = new Map<string, string>();
	for (const entry of git.run(["ls-tree", "-r", "-z", commit]).split("\0")) {
		const [meta, path] = entry.split("\t");
		if (path) images.set(path, meta.split(" ")[2]);
	}
	return images;
}
