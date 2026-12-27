import { gitErrorText } from "./gitErrorText";
import type { DocsImagesGit } from "./openDocsImagesGit";

export function fetchLatestCommit(
	git: DocsImagesGit,
	repository: string,
	branch: string,
): string {
	try {
		git.run(["fetch", "-q", "--depth=1", "--no-tags", repository, branch]);
		return git.run(["rev-parse", "FETCH_HEAD"]).trim();
	} catch (error) {
		throw new Error(
			`Could not fetch the latest docs images from ${repository}:\n${gitErrorText(error)}`,
		);
	}
}
