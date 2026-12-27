import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const GIT_CONFIG = [
	"user.name=test",
	"user.email=test@localhost",
	"commit.gpgsign=false",
	"core.excludesFile=",
].flatMap((setting) => ["-c", setting]);

function git(cwd: string, ...args: string[]): string {
	return execFileSync("git", [...GIT_CONFIG, ...args], {
		cwd,
		encoding: "utf8",
		stdio: "pipe",
	}).trim();
}

function write(path: string, content: string): void {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, content);
}

function commitImages(
	images: string,
	files: Record<string, string | null>,
): string {
	for (const [file, content] of Object.entries(files)) {
		const path = join(images, file);
		if (content === null) rmSync(path);
		else write(path, content);
	}
	git(images, "add", "-A");
	git(images, "commit", "-q", "-m", "images");
	return git(images, "rev-parse", "HEAD");
}

function pin(site: string, images: string, commit: string): void {
	const repository = pathToFileURL(images).href;
	write(join(site, "docs/images.json"), JSON.stringify({ repository, commit }));
}

function declare(site: string, ...files: string[]): void {
	const screenshots = files.map((file) => `  - file: ${file}\n    theme: dark`);
	write(
		join(site, "docs/src/content/docs/page.md"),
		`---\nscreenshots:\n${screenshots.join("\n")}\n---\n`,
	);
}

export const docsImagesTestRepo = { git, write, commitImages, pin, declare };
