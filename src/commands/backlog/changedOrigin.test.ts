import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { originForCwd } from "../sessions/daemon/originForCwd";
import { getCachedOrigin, getCachedOriginAsync } from "./getCachedOrigin";
import * as currentOrigin from "./getCurrentOrigin";
import * as currentOriginAsync from "./resolveCurrentOriginAsync";

vi.mock("./getCurrentOrigin", { spy: true });
vi.mock("./resolveCurrentOriginAsync", { spy: true });

const OLD = "github.com/old/repo";
const NEW = "github.com/new/repo";

let base: string;
let clone: string;

function git(...args: string[]): void {
	execFileSync(
		"git",
		["-c", "user.name=t", "-c", "user.email=t@t", "-C", clone, ...args],
		{ stdio: "ignore" },
	);
}

function setOrigin(origin: string): void {
	git("remote", "set-url", "origin", `https://${origin}.git`);
}

function addWorktree(): string {
	const worktree = join(base, "repo-2");
	git("commit", "-q", "--allow-empty", "--no-verify", "-m", "init");
	git("worktree", "add", "-q", "-b", "repo-2", worktree);
	return worktree;
}

function timesResolved(): number {
	return (
		vi.mocked(currentOrigin.resolveCurrentOrigin).mock.calls.length +
		vi.mocked(currentOriginAsync.resolveCurrentOriginAsync).mock.calls.length
	);
}

describe.each([
	["getCachedOrigin", async (cwd: string) => getCachedOrigin(cwd)],
	["getCachedOriginAsync", getCachedOriginAsync],
	["originForCwd", async (cwd: string) => originForCwd(cwd)],
])("%s", (_name, lookup) => {
	beforeEach(() => {
		vi.clearAllMocks();
		base = realpathSync(mkdtempSync(join(tmpdir(), "changed-origin-")));
		clone = join(base, "repo");
		execFileSync("git", ["init", "-q", clone], { stdio: "ignore" });
		git("remote", "add", "origin", `https://${OLD}.git`);
	});

	afterEach(() => rmSync(base, { recursive: true, force: true }));

	it("reports a clone's new origin after its remote changes", async () => {
		expect(await lookup(clone)).toBe(OLD);

		setOrigin(NEW);

		expect(await lookup(clone)).toBe(NEW);
	});

	it("reports a worktree's new origin after its clone's remote changes", async () => {
		const worktree = addWorktree();
		expect(await lookup(worktree)).toBe(OLD);

		setOrigin(NEW);

		expect(await lookup(worktree)).toBe(NEW);
	});

	it("resolves an unchanged clone and its worktree once each", async () => {
		const worktree = addWorktree();
		await lookup(clone);
		await lookup(worktree);

		expect(await lookup(clone)).toBe(OLD);
		expect(await lookup(worktree)).toBe(OLD);
		expect(timesResolved()).toBe(2);
	});

	it("resolves once more after a change, then caches again", async () => {
		await lookup(clone);
		setOrigin(NEW);
		await lookup(clone);

		expect(await lookup(clone)).toBe(NEW);
		expect(timesResolved()).toBe(2);
	});

	it("keeps the last known origin of a deleted clone", async () => {
		await lookup(clone);
		rmSync(clone, { recursive: true });

		expect(await lookup(clone)).toBe(OLD);
	});
});
