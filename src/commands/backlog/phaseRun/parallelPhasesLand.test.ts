import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AssistConfig } from "../../../shared/types";
import { pushAfterCommit } from "../../commit/pushAfterCommit";
import { landPhase } from "./landPhase";
import { publishItemTree } from "./publishItemTree";

const config = vi.hoisted(
	(): AssistConfig =>
		({
			commit: { push: true },
			worktree: { trunk: true },
		}) as AssistConfig,
);

vi.mock("../../../shared/loadConfig", () => ({ loadConfig: () => config }));
vi.mock("../../sessions/daemon/appendDaemonLog", () => ({
	appendDaemonLog: vi.fn(),
}));
vi.mock("./verifyAfterRebase", () => ({ verifyAfterRebase: () => true }));

function git(cwd: string, ...args: string[]): string {
	return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function commit(cwd: string, file: string): void {
	writeFileSync(join(cwd, file), file);
	git(cwd, "add", file);
	git(cwd, "commit", "-qm", file);
}

describe("two parallel phases under commit.push and worktree.trunk", () => {
	let root: string;
	let remote: string;
	let itemTree: string;
	const cwd = process.cwd();

	function phaseTree(name: string, tracksMain: boolean): string {
		const tree = join(root, name);
		git(itemTree, "worktree", "add", "-q", "-b", name, tree);
		if (tracksMain) git(tree, "branch", "--set-upstream-to", "origin/main");
		return tree;
	}

	function commitInPhase(tree: string, file: string): void {
		commit(tree, file);
		process.chdir(tree);
		pushAfterCommit(config);
	}

	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "parallel-phases-"));
		remote = join(root, "remote.git");
		itemTree = join(root, "item");
		execFileSync("git", ["init", "-q", "--bare", "-b", "main", remote]);
		execFileSync("git", ["init", "-q", "-b", "item", itemTree]);
		git(itemTree, "config", "user.email", "t@example.com");
		git(itemTree, "config", "user.name", "t");
		commit(itemTree, "base.txt");
		git(itemTree, "remote", "add", "origin", remote);
		git(itemTree, "push", "-q", "-u", "origin", "item:main");
		process.env.ASSIST_PHASE_LAND_TREE = itemTree;
		process.exitCode = undefined;
		vi.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		process.chdir(cwd);
		rmSync(root, { recursive: true, force: true });
		delete process.env.ASSIST_PHASE_LAND_TREE;
		process.exitCode = undefined;
		vi.restoreAllMocks();
	});

	it("lands both phases on origin through backlog land, never by commit", () => {
		const base = git(remote, "rev-parse", "main");
		// why: phase one's worktree lost the race to track origin/main, as in the original incident.
		const one = phaseTree("phase-1", false);
		const two = phaseTree("phase-2", true);

		commitInPhase(two, "two.txt");
		commitInPhase(one, "one.txt");
		expect(git(remote, "rev-parse", "main")).toBe(base);

		process.chdir(two);
		landPhase();
		process.chdir(one);
		landPhase();

		expect(process.exitCode).toBeUndefined();
		const files = git(remote, "ls-tree", "--name-only", "main").split("\n");
		expect(files).toEqual(expect.arrayContaining(["one.txt", "two.txt"]));
		expect(git(itemTree, "rev-parse", "HEAD")).toBe(
			git(remote, "rev-parse", "main"),
		);
	});

	it("pushes item tree commits left unpushed once the run completes", () => {
		commit(itemTree, "landed.txt");

		publishItemTree(itemTree);

		expect(git(remote, "rev-parse", "main")).toBe(
			git(itemTree, "rev-parse", "HEAD"),
		);
	});

	it("reports item tree commits that track no remote branch", () => {
		git(itemTree, "branch", "--unset-upstream");
		commit(itemTree, "landed.txt");
		const log = vi.mocked(console.log);

		publishItemTree(itemTree);

		expect(log.mock.calls.flat().join("\n")).toContain("not pushed");
	});
});
