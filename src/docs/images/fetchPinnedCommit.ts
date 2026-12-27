import { gitErrorText } from "./gitErrorText";
import type { DocsImagesGit } from "./openDocsImagesGit";
import type { DocsImagesPin } from "./parseDocsImagesPin";

function hasCommit(git: DocsImagesGit, commit: string): boolean {
	try {
		git.run(["cat-file", "-e", `${commit}^{commit}`]);
		return true;
	} catch {
		return false;
	}
}

export function fetchPinnedCommit(
	git: DocsImagesGit,
	{ repository, commit }: DocsImagesPin,
): void {
	if (hasCommit(git, commit)) return;
	try {
		git.run(["fetch", "-q", "--depth=1", "--no-tags", repository, commit]);
	} catch (error) {
		throw new Error(
			`Could not fetch the docs images at ${commit} from ${repository}:\n${gitErrorText(error)}`,
		);
	}
}
