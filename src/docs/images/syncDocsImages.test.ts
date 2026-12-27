import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { syncDocsImages } from "./syncDocsImages";

let root: string;
let images: string;
let site: string;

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

function commitImages(files: Record<string, string | null>): string {
	for (const [file, content] of Object.entries(files)) {
		const path = join(images, file);
		if (content === null) rmSync(path);
		else write(path, content);
	}
	git(images, "add", "-A");
	git(images, "commit", "-q", "-m", "images");
	return git(images, "rev-parse", "HEAD");
}

function pin(commit: string, repository = pathToFileURL(images).href): void {
	write(join(site, "docs/images.json"), JSON.stringify({ repository, commit }));
}

function declare(...files: string[]): void {
	const screenshots = files.map((file) => `  - file: ${file}\n    theme: dark`);
	write(
		join(site, "docs/src/content/docs/page.md"),
		`---\nscreenshots:\n${screenshots.join("\n")}\n---\n`,
	);
}

const local = (file: string) => join(site, "docs/public", file);
const read = (file: string) => readFileSync(local(file), "utf8");
const sync = () => syncDocsImages(site);

describe("syncDocsImages", () => {
	let first: string;

	beforeEach(() => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		root = mkdtempSync(join(tmpdir(), "docs-images-"));
		images = join(root, "images");
		site = join(root, "site");
		for (const repo of [images, site]) {
			mkdirSync(repo);
			git(repo, "init", "-q");
		}
		write(local("favicon.png"), "favicon");
		declare("a.png", "b.png");
		commitImages({ "screenshots/a.png": "a0" });
		first = commitImages({
			"og.png": "card",
			"screenshots/a.png": "a1",
			"screenshots/b.png": "b1",
			"screenshots/c.png": "c1",
		});
		pin(first);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		rmSync(root, { recursive: true, force: true });
	});

	it("downloads the pinned images without the commits before them", () => {
		sync();

		expect(read("screenshots/a.png")).toBe("a1");
		expect(read("og.png")).toBe("card");
		expect(read("favicon.png")).toBe("favicon");
		const imagesDir = join(site, ".git/assist-docs");
		expect(
			git(site, "--git-dir", imagesDir, "rev-list", "--count", "HEAD"),
		).toBe("1");
	});

	it("fetches into a linked worktree separately from the main checkout", () => {
		git(site, "add", "docs/images.json", "docs/src");
		git(site, "commit", "-q", "-m", "site");
		sync();
		const main = site;
		site = join(root, "linked");
		git(main, "worktree", "add", "-q", site);

		sync();

		expect(read("screenshots/a.png")).toBe("a1");
	});

	it("needs no remote while the pin is unchanged", () => {
		sync();
		rmSync(images, { recursive: true });

		expect(sync).not.toThrow();
		expect(read("screenshots/a.png")).toBe("a1");
	});

	it("restores missing images that are still in use, but not removed ones", () => {
		sync();
		for (const file of ["og.png", "screenshots/a.png", "screenshots/c.png"])
			rmSync(local(file));

		sync();

		expect(read("og.png")).toBe("card");
		expect(read("screenshots/a.png")).toBe("a1");
		expect(existsSync(local("screenshots/c.png"))).toBe(false);
	});

	it("follows the pin to added, changed and removed images, and back", () => {
		sync();
		pin(
			commitImages({
				"screenshots/a.png": "a2",
				"screenshots/c.png": null,
				"screenshots/d.png": "d2",
			}),
		);

		sync();

		expect(read("screenshots/a.png")).toBe("a2");
		expect(read("screenshots/b.png")).toBe("b1");
		expect(existsSync(local("screenshots/c.png"))).toBe(false);
		expect(read("screenshots/d.png")).toBe("d2");

		pin(first);
		sync();

		expect(read("screenshots/a.png")).toBe("a1");
		expect(read("screenshots/c.png")).toBe("c1");
		expect(existsSync(local("screenshots/d.png"))).toBe(false);
	});

	it("keeps unpublished captures when the pin changes the same images", () => {
		sync();
		write(local("screenshots/a.png"), "captured a");
		write(local("screenshots/c.png"), "captured c");
		write(local("screenshots/d.png"), "captured d");
		rmSync(local("screenshots/b.png"));
		declare("a.png");
		pin(
			commitImages({
				"screenshots/a.png": "a2",
				"screenshots/b.png": "b2",
				"screenshots/c.png": null,
				"screenshots/d.png": "d2",
			}),
		);

		sync();
		sync();

		expect(read("screenshots/a.png")).toBe("captured a");
		expect(existsSync(local("screenshots/b.png"))).toBe(false);
		expect(read("screenshots/c.png")).toBe("captured c");
		expect(read("screenshots/d.png")).toBe("captured d");
	});

	it("keeps images captured before the first fetch", () => {
		write(local("screenshots/a.png"), "captured a");

		sync();

		expect(read("screenshots/a.png")).toBe("captured a");
		expect(read("screenshots/b.png")).toBe("b1");
	});

	it("says why a fetch failed, leaves the images alone and recovers", () => {
		sync();
		write(local("screenshots/b.png"), "captured b");
		const next = commitImages({ "screenshots/a.png": "a2" });
		pin(next, pathToFileURL(join(root, "nowhere")).href);

		expect(sync).toThrow(
			new RegExp(`Could not fetch the docs images at ${next}[^]*nowhere`),
		);
		expect(read("screenshots/a.png")).toBe("a1");
		expect(read("screenshots/b.png")).toBe("captured b");

		pin(next);
		sync();

		expect(read("screenshots/a.png")).toBe("a2");
		expect(read("screenshots/b.png")).toBe("captured b");
	});

	it("rejects a pin that is not a full commit SHA", () => {
		pin("main");

		expect(sync).toThrow("must be a full commit SHA");
	});
});
