import type { DocsImagesGit } from "./openDocsImagesGit";

export function restoreImages(git: DocsImagesGit, paths: string[]): void {
	if (paths.length === 0) return;
	git.run(["checkout-index", "-f", "-z", "--stdin"], {
		input: paths.map((path) => `${path}\0`).join(""),
	});
}
