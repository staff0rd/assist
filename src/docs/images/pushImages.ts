import { existsSync } from "node:fs";
import { join } from "node:path";
import { commitImages } from "./commitImages";
import { fetchLatestCommit } from "./fetchLatestCommit";
import { gitErrorText } from "./gitErrorText";
import { listCommitImages } from "./listCommitImages";
import type { listUnpublishedImages } from "./listUnpublishedImages";
import { listUsedImages } from "./listUsedImages";
import type { DocsImagesGit } from "./openDocsImagesGit";
import type { DocsImagesPin } from "./parseDocsImagesPin";

const BRANCH = "refs/heads/main";

type PushInput = {
	repoRoot: string;
	pin: DocsImagesPin;
	unpublished: ReturnType<typeof listUnpublishedImages>;
};

type Pushed = { commit: string; keptRemovals: string[] };

function commitOnTopOf(
	git: DocsImagesGit,
	latest: string,
	{ repoRoot, pin, unpublished }: PushInput,
): Pushed {
	const before = listCommitImages(git, pin.commit);
	const after = listCommitImages(git, latest);
	const keptRemovals = unpublished
		.filter(
			({ path, removed }) =>
				removed && after.has(path) && after.get(path) !== before.get(path),
		)
		.map(({ path }) => path);
	// why: another worktree may have removed an image this one's pages still use
	const stillUsed = [...listUsedImages(repoRoot)].filter(
		(path) => !after.has(path) && existsSync(join(git.publicDir, path)),
	);
	const paths = unpublished
		.map(({ path }) => path)
		.filter((path) => !keptRemovals.includes(path));
	return {
		commit: commitImages(git, repoRoot, latest, [...paths, ...stillUsed]),
		keptRemovals,
	};
}

export function pushImages(git: DocsImagesGit, input: PushInput): Pushed {
	const { repository } = input.pin;
	let latest = fetchLatestCommit(git, repository, BRANCH);
	for (;;) {
		const next = commitOnTopOf(git, latest, input);
		if (next.commit === latest) return next;
		try {
			git.run(["push", "-q", repository, `${next.commit}:${BRANCH}`]);
			return next;
		} catch (error) {
			const moved = fetchLatestCommit(git, repository, BRANCH);
			if (moved === next.commit) return next;
			if (moved === latest)
				throw new Error(
					`Could not push the docs images to ${repository}; the pin and your images are unchanged:\n${gitErrorText(error)}`,
				);
			latest = moved;
		}
	}
}
