import {
	chmodSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { docsImagesTestRepo } from "./docsImagesTestRepo";
import { listImagesChangedSince } from "./listImagesChangedSince";
import { publishCapturedImages } from "./publishCapturedImages";
import { syncDocsImages } from "./syncDocsImages";

const mockLocked = vi.fn<() => Promise<boolean>>();
vi.mock("../../commands/backlog/isDocsLocked", () => ({
	isDocsLocked: () => mockLocked(),
}));

const { git, write, commitImages, pin, declare } = docsImagesTestRepo;

let root: string;
let images: string;
let site: string;
let other: string;
let first: string;

const local = (tree: string, file: string) => join(tree, "docs/public", file);
const read = (tree: string, file: string) =>
	readFileSync(local(tree, file), "utf8");
const readPinFile = (tree: string) =>
	readFileSync(join(tree, "docs/images.json"), "utf8");
const pinned = (tree: string): string => JSON.parse(readPinFile(tree)).commit;
const published = (commit: string) =>
	Object.fromEntries(
		git(images, "ls-tree", "-r", "--name-only", commit)
			.split("\n")
			.map((file) => [file, git(images, "show", `${commit}:${file}`)]),
	);
const latest = () => git(images, "rev-parse", "main");
const hook = (path: string, ...lines: string[]) => {
	write(path, ["#!/bin/sh", ...lines, ""].join("\n"));
	chmodSync(path, 0o755);
};

beforeEach(() => {
	vi.spyOn(console, "log").mockImplementation(() => {});
	mockLocked.mockReset().mockResolvedValue(false);
	root = mkdtempSync(join(tmpdir(), "publish-images-"));
	images = join(root, "images");
	site = join(root, "site");
	other = join(root, "other");
	for (const repo of [images, site]) {
		mkdirSync(repo);
		git(repo, "init", "-q", "-b", "main");
		git(repo, "config", "user.name", "test");
		git(repo, "config", "user.email", "test@localhost");
	}
	git(images, "config", "receive.denyCurrentBranch", "ignore");
	declare(site, "a.png", "b.png");
	commitImages(images, { "screenshots/a.png": "a0" });
	first = commitImages(images, {
		"og.png": "card",
		"screenshots/a.png": "a1",
		"screenshots/b.png": "b1",
		"screenshots/c.png": "c1",
	});
	pin(site, images, first);
	git(site, "add", "docs/images.json", "docs/src");
	git(site, "commit", "-q", "-m", "site");
	git(site, "worktree", "add", "-q", other);
	syncDocsImages(site);
	syncDocsImages(other);
});

afterEach(() => {
	vi.restoreAllMocks();
	rmSync(root, { recursive: true, force: true });
});

describe("publishCapturedImages", () => {
	it("publishes added, changed and removed images and updates the pin", async () => {
		write(local(site, "screenshots/a.png"), "a2");
		write(local(site, "screenshots/d.png"), "d2");
		rmSync(local(site, "screenshots/c.png"));

		await publishCapturedImages(site);

		const commit = latest();
		expect(pinned(site)).toBe(commit);
		expect(published(commit)).toEqual({
			"og.png": "card",
			"screenshots/a.png": "a2",
			"screenshots/b.png": "b1",
			"screenshots/d.png": "d2",
		});
		expect(git(images, "rev-parse", "main^")).toBe(first);

		await publishCapturedImages(site);

		expect(latest()).toBe(commit);
	});

	it("does nothing when no image changed, even if others published", async () => {
		const pinFile = readPinFile(site);
		const theirs = commitImages(images, { "screenshots/a.png": "a2" });

		await publishCapturedImages(site);

		expect(latest()).toBe(theirs);
		expect(readPinFile(site)).toBe(pinFile);
	});

	it("keeps both sets of images from two worktrees at the same pin", async () => {
		write(local(site, "screenshots/a.png"), "a2");
		write(local(site, "screenshots/d.png"), "d2");
		write(local(other, "screenshots/b.png"), "b2");
		write(local(other, "screenshots/e.png"), "e2");

		await publishCapturedImages(site);
		await publishCapturedImages(other);

		expect(pinned(other)).toBe(latest());
		expect(published(latest())).toEqual({
			"og.png": "card",
			"screenshots/a.png": "a2",
			"screenshots/b.png": "b2",
			"screenshots/c.png": "c1",
			"screenshots/d.png": "d2",
			"screenshots/e.png": "e2",
		});
		expect(read(other, "screenshots/a.png")).toBe("a2");
	});

	it("keeps an image another worktree removed while this one's pages use it", async () => {
		declare(site, "b.png");
		rmSync(local(site, "screenshots/a.png"));
		write(local(other, "screenshots/b.png"), "b2");

		await publishCapturedImages(site);
		expect(published(latest())).not.toHaveProperty(["screenshots/a.png"]);
		await publishCapturedImages(other);

		expect(published(latest())).toMatchObject({
			"screenshots/a.png": "a1",
			"screenshots/b.png": "b2",
		});
	});

	it("does not remove an image another worktree recaptured", async () => {
		write(local(site, "screenshots/c.png"), "c2");
		rmSync(local(other, "screenshots/c.png"));

		await publishCapturedImages(site);
		await publishCapturedImages(other);

		expect(published(latest())["screenshots/c.png"]).toBe("c2");
		expect(read(other, "screenshots/c.png")).toBe("c2");
	});

	it("publishes on top of images pushed during its own push", async () => {
		const rival = commitImages(images, { "screenshots/b.png": "b2" });
		git(images, "reset", "-q", "--hard", first);
		const raced = join(root, "raced");
		hook(
			join(site, ".git/assist-docs/hooks/pre-push"),
			`[ -e '${raced}' ] && exit 0`,
			`touch '${raced}'`,
			"unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE",
			`git -C '${images}' update-ref refs/heads/main ${rival}`,
		);
		write(local(site, "screenshots/a.png"), "a2");

		await publishCapturedImages(site);

		expect(existsSync(raced)).toBe(true);
		expect(git(images, "rev-parse", "main^")).toBe(rival);
		expect(published(pinned(site))).toMatchObject({
			"screenshots/a.png": "a2",
			"screenshots/b.png": "b2",
		});
	});

	it("says why a push was rejected and leaves the pin and images alone", async () => {
		const reject = join(images, ".git/hooks/pre-receive");
		hook(reject, "echo 'no pushing today' >&2", "exit 1");
		write(local(site, "screenshots/a.png"), "a2");
		rmSync(local(site, "screenshots/c.png"));

		await expect(publishCapturedImages(site)).rejects.toThrow(
			/Could not push the docs images[^]*no pushing today/,
		);
		expect(pinned(site)).toBe(first);
		expect(latest()).toBe(first);
		expect(read(site, "screenshots/a.png")).toBe("a2");
		expect(existsSync(local(site, "screenshots/c.png"))).toBe(false);

		rmSync(reject);
		await publishCapturedImages(site);

		expect(published(pinned(site))["screenshots/a.png"]).toBe("a2");
	});

	it("refuses while the docs are locked", async () => {
		mockLocked.mockResolvedValue(true);
		write(local(site, "screenshots/a.png"), "a2");

		await expect(publishCapturedImages(site)).rejects.toThrow(
			/were not published[^]*locked during development/,
		);
		expect(latest()).toBe(first);
		expect(pinned(site)).toBe(first);
	});
});

describe("listImagesChangedSince", () => {
	it("names new and recaptured images, before and after publishing", async () => {
		expect(listImagesChangedSince(site, "main")).toEqual(new Set());

		write(local(site, "screenshots/a.png"), "a2");
		write(local(site, "screenshots/d.png"), "d2");
		rmSync(local(site, "screenshots/c.png"));
		const changed = new Set(["a.png", "d.png"]);

		expect(listImagesChangedSince(site, "main")).toEqual(changed);
		await publishCapturedImages(site);
		expect(listImagesChangedSince(site, "main")).toEqual(changed);

		git(site, "commit", "-q", "-am", "pages");
		expect(listImagesChangedSince(site, "main")).toEqual(new Set());
	});

	it("says so when the compared commit names no images", () => {
		git(site, "rm", "-q", "--cached", "docs/images.json");
		git(site, "commit", "-q", "-m", "no pin");

		expect(() => listImagesChangedSince(site, "main")).toThrow(
			"main:docs/images.json does not exist",
		);
	});
});
