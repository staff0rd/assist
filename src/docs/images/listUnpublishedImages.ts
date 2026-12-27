import type { DocsImagesGit } from "./openDocsImagesGit";
import { unpublishedImagesArgs } from "./unpublishedImagesArgs";

type UnpublishedImage = { path: string; removed: boolean };

export function listUnpublishedImages(git: DocsImagesGit): UnpublishedImage[] {
	return git
		.run(unpublishedImagesArgs)
		.split("\0")
		.filter(Boolean)
		.map((entry) => ({
			path: entry.slice(3),
			removed: entry.slice(0, 2).includes("D"),
		}));
}
