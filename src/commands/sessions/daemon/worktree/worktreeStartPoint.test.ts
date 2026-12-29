import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { daemonLog } from "../daemonLog";
import { addWorktree } from "./addWorktree";
import { worktreeStartPoint } from "./worktreeStartPoint";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./readWorktreeRegistry", () => ({ recordWorktree: vi.fn() }));
vi.mock("../../../backlog/getCachedOrigin", () => ({
	getCachedOrigin: () => "github.com/acme/repo",
}));

function git(cwd: string, ...args: string[]): string {
	return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function commit(cwd: string, message: string): void {
	git(
		cwd,
		"-c",
		"user.email=t@example.com",
		"-c",
		"user.name=t",
		"commit",
		"-q",
		"--allow-empty",
		"-m",
		message,
	);
}

describe("worktreeStartPoint", () => {
	let root: string;
	let origin: string;
	let clone: string;

	beforeEach(() => {
		vi.clearAllMocks();
		root = mkdtempSync(join(tmpdir(), "start-point-"));
		origin = join(root, "origin");
		clone = join(root, "repo");
		execFileSync("git", ["init", "-q", "-b", "main", origin]);
		commit(origin, "base");
		execFileSync("git", ["clone", "-q", origin, clone]);
	});

	afterEach(() => {
		rmSync(root, { recursive: true, force: true });
	});

	describe("when the clone's branch tracks origin/main under another name", () => {
		beforeEach(() => {
			git(clone, "checkout", "-q", "-b", "feature", "--track", "origin/main");
			commit(origin, "newer");
		});

		it("starts from and tracks the upstream", async () => {
			expect(await worktreeStartPoint(clone, true)).toEqual({
				ref: "origin/main",
				track: true,
			});
		});

		it("allocates the worktree at the freshly fetched upstream", async () => {
			const tree = join(root, "repo-2");

			await addWorktree(clone, tree, { trunk: true });

			const latest = git(origin, "rev-parse", "main");
			expect(git(clone, "rev-parse", "HEAD")).not.toBe(latest);
			expect(git(tree, "rev-parse", "HEAD")).toBe(latest);
			expect(git(tree, "rev-parse", "--abbrev-ref", "@{upstream}")).toBe(
				"origin/main",
			);
			expect(daemonLog).toHaveBeenCalledWith(
				expect.stringContaining("tracking origin/main"),
			);
		});

		it("prefers a same-named branch on origin", async () => {
			git(origin, "branch", "feature");
			git(clone, "fetch", "-q");

			expect(await worktreeStartPoint(clone, true)).toEqual({
				ref: "origin/feature",
				track: true,
			});
		});

		it("falls back to HEAD when the upstream ref is gone", async () => {
			git(clone, "update-ref", "-d", "refs/remotes/origin/main");

			expect(await worktreeStartPoint(clone, true)).toEqual({
				ref: "HEAD",
				track: false,
			});
		});

		it("starts off the remote default untracked with trunk off", async () => {
			expect(await worktreeStartPoint(clone, false)).toEqual({
				ref: "origin/main",
				track: false,
			});
		});
	});

	it("falls back to HEAD when the clone's branch has no upstream", async () => {
		git(clone, "checkout", "-q", "--no-track", "-b", "feature");

		expect(await worktreeStartPoint(clone, true)).toEqual({
			ref: "HEAD",
			track: false,
		});
	});

	it("falls back to HEAD when the upstream is a local branch", async () => {
		git(clone, "checkout", "-q", "-b", "feature", "--track", "main");

		expect(await worktreeStartPoint(clone, true)).toEqual({
			ref: "HEAD",
			track: false,
		});
	});
});
