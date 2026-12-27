import { join } from "node:path";
import { listDeclaredScreenshots } from "../../commands/backlog/docsScreenshots/listDeclaredScreenshots";
import { fetchPinnedCommit } from "./fetchPinnedCommit";
import { listUnpublishedImages } from "./listUnpublishedImages";
import { type DocsImagesGit, openDocsImagesGit } from "./openDocsImagesGit";
import { readDocsImagesPin } from "./readDocsImagesPin";
import { switchToCommit } from "./switchToCommit";

function currentCommit(git: DocsImagesGit): string | undefined {
	try {
		return git.run(["rev-parse", "--verify", "-q", "HEAD"]).trim();
	} catch {
		return undefined;
	}
}

function listUsedImages(repoRoot: string): Set<string> {
	const screenshots = listDeclaredScreenshots(
		join(repoRoot, "docs/src/content/docs"),
	);
	return new Set([
		"og.png",
		...[...screenshots].map((file) => `screenshots/${file}`),
	]);
}

function restoreMissingUsedImages(git: DocsImagesGit, repoRoot: string): void {
	const used = listUsedImages(repoRoot);
	const missing = listUnpublishedImages(git).filter(
		({ path, removed }) => removed && used.has(path),
	);
	if (missing.length === 0) return;
	git.run(["checkout-index", "-f", "-z", "--stdin"], {
		input: missing.map(({ path }) => `${path}\0`).join(""),
	});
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
