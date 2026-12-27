import { fetchPinnedCommit } from "./fetchPinnedCommit";
import { listUnpublishedImages } from "./listUnpublishedImages";
import { listUsedImages } from "./listUsedImages";
import { type DocsImagesGit, openDocsImagesGit } from "./openDocsImagesGit";
import { readDocsImagesPin } from "./readDocsImagesPin";
import { restoreImages } from "./restoreImages";
import { switchToCommit } from "./switchToCommit";

function currentCommit(git: DocsImagesGit): string | undefined {
	try {
		return git.run(["rev-parse", "--verify", "-q", "HEAD"]).trim();
	} catch {
		return undefined;
	}
}

function restoreMissingUsedImages(git: DocsImagesGit, repoRoot: string): void {
	const used = listUsedImages(repoRoot);
	restoreImages(
		git,
		listUnpublishedImages(git)
			.filter(({ path, removed }) => removed && used.has(path))
			.map(({ path }) => path),
	);
}

export function syncDocsImages(repoRoot: string): void {
	const pin = readDocsImagesPin(repoRoot);
	const git = openDocsImagesGit(repoRoot);
	const current = currentCommit(git);
	if (current !== pin.commit) {
		console.log(`Fetching docs images at ${pin.commit.slice(0, 9)}`);
		fetchPinnedCommit(git, pin);
		const kept = switchToCommit(git, current, pin.commit);
		if (kept.length > 0)
			console.log(`Kept unpublished docs images:\n  ${kept.join("\n  ")}`);
	}
	restoreMissingUsedImages(git, repoRoot);
}
