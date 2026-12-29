import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveTargetRepo } from "./resolveTargetRepo";

let root: string;
let repo: string;
let baseDir: string;

const git = (cwd: string, ...args: string[]) =>
	execFileSync("git", args, { cwd, stdio: "ignore" });
const runFrom = (cwd: string) => vi.spyOn(process, "cwd").mockReturnValue(cwd);

beforeEach(() => {
	root = realpathSync(mkdtempSync(join(tmpdir(), "resolve-target-")));
	baseDir = join(root, "clones");
	mkdirSync(baseDir);
	repo = join(root, "repo");
	mkdirSync(join(repo, "src", "deep"), { recursive: true });
	git(repo, "init", "-q");
	git(
		repo,
		"-c",
		"user.email=t@t",
		"-c",
		"user.name=t",
		"commit",
		"-q",
		"--allow-empty",
		"-m",
		"init",
	);
});

afterEach(() => {
	vi.restoreAllMocks();
	rmSync(root, { recursive: true, force: true });
});

describe("resolveTargetRepo", () => {
	it("resolves . at the checkout root to that root", () => {
		runFrom(repo);
		expect(resolveTargetRepo(".", baseDir)).toBe(repo);
	});

	it("resolves . and .. from a subfolder to the checkout root", () => {
		runFrom(join(repo, "src", "deep"));
		expect(resolveTargetRepo(".", baseDir)).toBe(repo);
		expect(resolveTargetRepo("..", baseDir)).toBe(repo);
	});

	it("resolves . inside a worktree to the worktree root", () => {
		const worktree = join(root, "wt");
		git(repo, "worktree", "add", "-q", worktree);
		mkdirSync(join(worktree, "sub"));
		runFrom(join(worktree, "sub"));
		expect(resolveTargetRepo(".", baseDir)).toBe(worktree);
	});

	it("rejects . outside any git checkout", () => {
		const plain = join(root, "plain");
		mkdirSync(plain);
		runFrom(plain);
		expect(() => resolveTargetRepo(".", baseDir)).toThrow(/Unknown repo "\."/);
	});

	it("rejects a subfolder of a checkout other than the current one", () => {
		const plain = join(root, "plain");
		mkdirSync(plain);
		runFrom(plain);
		expect(() => resolveTargetRepo(join(repo, "src"), baseDir)).toThrow(
			/Unknown repo/,
		);
	});

	it("still resolves a clone by folder name and another repo's root", () => {
		const clone = join(baseDir, "other");
		mkdirSync(clone);
		git(clone, "init", "-q");
		runFrom(repo);
		expect(resolveTargetRepo("other", baseDir)).toBe(clone);
		expect(resolveTargetRepo(clone, baseDir)).toBe(clone);
	});
});
