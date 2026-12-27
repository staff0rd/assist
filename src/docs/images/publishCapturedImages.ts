import { isDocsLocked } from "../../commands/backlog/isDocsLocked";
import { DOCS_LOCK_REASON } from "../../commands/backlog/isDocsPath";
import { listUnpublishedImages } from "./listUnpublishedImages";
import { openDocsImagesGit } from "./openDocsImagesGit";
import { pushImages } from "./pushImages";
import { readDocsImagesPin } from "./readDocsImagesPin";
import { restoreImages } from "./restoreImages";
import { switchToCommit } from "./switchToCommit";
import { syncDocsImages } from "./syncDocsImages";
import { writeDocsImagesPin } from "./writeDocsImagesPin";

export async function publishCapturedImages(repoRoot: string): Promise<void> {
	if (await isDocsLocked())
		throw new Error(`Docs images were not published. ${DOCS_LOCK_REASON}`);
	syncDocsImages(repoRoot);
	const pin = readDocsImagesPin(repoRoot);
	const git = openDocsImagesGit(repoRoot);
	const unpublished = listUnpublishedImages(git);
	if (unpublished.length === 0) {
		console.log("No docs images changed; nothing to publish");
		return;
	}
	const { commit, keptRemovals } = pushImages(git, {
		repoRoot,
		pin,
		unpublished,
	});
	writeDocsImagesPin(repoRoot, { ...pin, commit });
	switchToCommit(git, pin.commit, commit);
	restoreImages(git, keptRemovals);

	const lines = unpublished
		.filter(({ path }) => !keptRemovals.includes(path))
		.map(({ path, removed }) => `  ${path}${removed ? " (removed)" : ""}`);
	if (lines.length > 0)
		console.log(`Published docs images:\n${lines.join("\n")}`);
	if (keptRemovals.length > 0)
		console.log(
			`Not removed, since they were recaptured elsewhere:\n  ${keptRemovals.join("\n  ")}`,
		);
	console.log(
		`docs/images.json now names ${commit.slice(0, 9)}; commit it with the pages`,
	);
}
