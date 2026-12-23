import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { allocateTree } from "./allocateTree";
import { reapWorktree } from "./reapWorktree";
import { resolveBranchStart } from "./resolveBranchStart";
import type { CreateSpawnRequest } from "./spawnInTree";
import { spawnOnBranch } from "./spawnOnBranch";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./readWorktreeRegistry", () => ({
	recordWorktree: vi.fn(),
	forgetWorktree: vi.fn(),
	worktreeAttributionIncludingReaped: vi.fn(() => undefined),
}));
vi.mock("./removeBindMountContainers", () => ({
	removeBindMountContainers: vi.fn(async () => {}),
}));

let base: string;
let clone: string;

const identity = {
	GIT_AUTHOR_NAME: "test",
	GIT_AUTHOR_EMAIL: "test@example.com",
	GIT_COMMITTER_NAME: "test",
	GIT_COMMITTER_EMAIL: "test@example.com",
};

function git(cwd: string, ...args: string[]): string {
	return execFileSync("git", args, {
		cwd,
		env: { ...process.env, ...identity },
		stdio: "pipe",
	})
		.toString()
		.trim();
}

const headOf = (cwd: string) => git(cwd, "symbolic-ref", "--short", "HEAD");

function setWorktrees(enabled: boolean): void {
	mkdirSync(join(clone, ".claude"), { recursive: true });
	writeFileSync(
		join(clone, ".claude", "assist.yml"),
		`worktree:\n  enabled: ${enabled}\n  trunk: false\n  install: false\n`,
	);
}

beforeEach(() => {
	base = realpathSync(mkdtempSync(join(tmpdir(), "spawn-on-branch-")));
	const origin = join(base, "origin.git");
	const other = join(base, "other");
	clone = join(base, "repo");
	git(base, "init", "--bare", "-b", "main", origin);
	git(base, "clone", origin, other);
	writeFileSync(join(other, ".gitignore"), ".claude\n");
	git(other, "add", ".");
	git(other, "commit", "-m", "init");
	git(other, "push", "origin", "HEAD:main");
	git(base, "clone", origin, clone);
	git(clone, "branch", "feat/local", "origin/main");
	git(other, "push", "origin", "HEAD:feat/remote", "HEAD:repo-2");
	setWorktrees(true);
});

afterEach(() => rmSync(base, { recursive: true, force: true }));

async function start(branch: string) {
	await resolveBranchStart(clone, branch, { fetch: true });
	const spawn = vi.fn((_request: CreateSpawnRequest) => "9");
	expect(await spawnOnBranch(spawn, { cwd: clone }, branch)).toBe("9");
	const { cwd, inPlace, branch: checkout } = spawn.mock.calls[0]![0];
	const alloc = allocateTree(cwd, new Set(), { inPlace, branch: checkout });
	await alloc.ready;
	return { cwd: alloc.cwd as string, created: alloc.created };
}

const refusal = (branch: string) =>
	expect(resolveBranchStart(clone, branch, { fetch: true })).rejects;

describe("starting a session on a branch", () => {
	it("uses the worktree already holding the branch", async () => {
		const held = join(base, "elsewhere");
		git(clone, "worktree", "add", held, "feat/local");

		expect(await start("feat/local")).toEqual({ cwd: held, created: false });
	});

	it("checks a local branch out in a new worktree", async () => {
		const tree = await start("feat/local");

		expect(tree).toEqual({ cwd: join(base, "repo-2"), created: true });
		expect(headOf(tree.cwd)).toBe("feat/local");
	});

	it("checks out a branch only on origin, pushed since the last fetch, tracking it", async () => {
		const { cwd } = await start("feat/remote");

		expect(headOf(cwd)).toBe("feat/remote");
		expect(git(cwd, "rev-parse", "--abbrev-ref", "@{upstream}")).toBe(
			"origin/feat/remote",
		);
	});

	it("starts the default branch as though no branch was named", async () => {
		expect(await resolveBranchStart(clone, "main")).toEqual({
			kind: "default",
			ref: "origin/main",
		});
		const { cwd, created } = await start("main");

		expect(created).toBe(true);
		expect(headOf(cwd)).toBe("repo-2");
	});

	it.each(["feat/local", "repo-2"])(
		"keeps %s when the session closes and its worktree is reaped",
		async (branch) => {
			const { cwd } = await start(branch);

			expect(await reapWorktree(cwd)).toEqual({ removed: true });

			expect(existsSync(cwd)).toBe(false);
			expect(git(clone, "branch", "--list", branch)).toContain(branch);
		},
	);

	it("refuses an unknown branch without spawning", async () => {
		await refusal("nope").toThrow('Unknown branch "nope"');
		const spawn = vi.fn();
		expect(await spawnOnBranch(spawn, { cwd: clone }, "nope")).toEqual({
			error: expect.stringContaining('Unknown branch "nope"'),
		});
		expect(spawn).not.toHaveBeenCalled();
	});

	it("says when origin could not be fetched", async () => {
		git(clone, "remote", "set-url", "origin", join(base, "gone.git"));
		await refusal("nope").toThrow("fetching origin failed");
	});

	it("refuses a branch whose worktree folder is missing", async () => {
		const held = join(base, "elsewhere");
		git(clone, "worktree", "add", held, "feat/local");
		rmSync(held, { recursive: true });

		await refusal("feat/local").toThrow("no longer exists");
	});

	describe("with worktrees off", () => {
		beforeEach(() => setWorktrees(false));

		it("refuses a branch that is not checked out", async () => {
			await refusal("feat/local").toThrow("worktree.enabled is off");
		});

		it("refuses the default branch while the clone is on another", async () => {
			git(clone, "checkout", "feat/local");
			await refusal("main").toThrow("worktree.enabled is off");
		});

		it("uses the clone when it has the branch checked out", async () => {
			expect(await start("main")).toEqual({ cwd: clone, created: false });
		});
	});
});
