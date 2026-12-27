import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fetchPinnedCommit } from "./fetchPinnedCommit";
import { listCommitImages } from "./listCommitImages";
import { type DocsImagesGit, openDocsImagesGit } from "./openDocsImagesGit";
import { DOCS_IMAGES_PIN_FILE, parseDocsImagesPin } from "./parseDocsImagesPin";

function readPinAt(repoRoot: string, ref: string) {
	const source = `${ref}:${DOCS_IMAGES_PIN_FILE}`;
	let text: string;
	try {
		text = execFileSync("git", ["show", source], {
			cwd: repoRoot,
			encoding: "utf8",
			stdio: "pipe",
		});
	} catch {
		throw new Error(
			`Can't tell which docs images changed: ${source} does not exist`,
		);
	}
	return parseDocsImagesPin(text, source);
}

function hashScreenshots(git: DocsImagesGit): [string, string][] {
	const dir = join(git.publicDir, "screenshots");
	if (!existsSync(dir)) return [];
	const files = readdirSync(dir).filter((file) => file.endsWith(".png"));
	if (files.length === 0) return [];
	const hashes = git
		.run(["hash-object", "--stdin-paths"], {
			input: files.map((file) => `screenshots/${file}\n`).join(""),
		})
		.split("\n");
	return files.map((file, index) => [file, hashes[index]]);
}

export function listImagesChangedSince(
	repoRoot: string,
	ref: string,
): Set<string> {
	const pin = readPinAt(repoRoot, ref);
	const git = openDocsImagesGit(repoRoot);
	fetchPinnedCommit(git, pin);
	const before = listCommitImages(git, pin.commit);
	return new Set(
		hashScreenshots(git)
			.filter(([file, hash]) => before.get(`screenshots/${file}`) !== hash)
			.map(([file]) => file),
	);
}
