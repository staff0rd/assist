import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { docsImagesTestRepo } from "../../../../docs/images/docsImagesTestRepo";
import { syncDocsImages } from "../../../../docs/images/syncDocsImages";
import { checkDurability } from "./treeDurability";

const { git, write, commitImages, pin } = docsImagesTestRepo;

let root: string;
let site: string;

beforeEach(() => {
	vi.spyOn(console, "log").mockImplementation(() => {});
	root = mkdtempSync(join(tmpdir(), "unpublished-images-"));
	const images = join(root, "images");
	const origin = join(root, "origin.git");
	site = join(root, "site");
	for (const repo of [images, site]) {
		mkdirSync(repo);
		git(repo, "init", "-q", "-b", "main");
	}
	pin(site, images, commitImages(images, { "screenshots/a.png": "a1" }));
	write(join(site, ".gitignore"), "screenshots\n");
	git(site, "add", "-A");
	git(site, "commit", "-q", "-m", "site");
	git(root, "init", "-q", "--bare", origin);
	git(site, "remote", "add", "origin", origin);
	git(site, "push", "-q", "-u", "origin", "main");
	syncDocsImages(site);
});

afterEach(() => {
	vi.restoreAllMocks();
	rmSync(root, { recursive: true, force: true });
});

it("holds a tree only while it has ignored, unpublished docs images", async () => {
	expect(await checkDurability(site)).toEqual({ durable: true });

	write(join(site, "docs/public/screenshots/b.png"), "captured");

	expect(git(site, "status", "--porcelain")).toBe("");
	expect(await checkDurability(site)).toEqual({
		durable: false,
		reason: "unpublished docs images",
	});
});
