import {
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dirtyTreePaths } from "./dirtyTreePaths";
import { gitSync } from "./git";
import { restoreInstallDirtied } from "./restoreInstallDirtied";

const logs: string[] = [];

vi.mock("../daemonLog", () => ({
	daemonLog: (line: string) => logs.push(line),
}));

const lockfile = "lockfileVersion: '9.0'\n";
let tree: string;

function snapshot(): string[] {
	return (dirtyTreePaths(tree) ?? []).map(({ path }) => path);
}

beforeEach(() => {
	logs.length = 0;
	tree = realpathSync(mkdtempSync(join(tmpdir(), "restore-install-")));
	gitSync(tree, ["init", "-q"]);
	writeFileSync(join(tree, "pnpm-lock.yaml"), lockfile);
	writeFileSync(join(tree, "package.json"), "{}\n");
	gitSync(tree, ["add", "."]);
	gitSync(tree, [
		"-c",
		"user.name=t",
		"-c",
		"user.email=t@t",
		"commit",
		"-qm",
		"init",
	]);
});

afterEach(() => rmSync(tree, { recursive: true, force: true }));

describe("restoreInstallDirtied", () => {
	it("restores a lockfile the install rewrote and logs it", () => {
		const before = snapshot();
		writeFileSync(join(tree, "pnpm-lock.yaml"), `${lockfile}extra: 1\n`);

		restoreInstallDirtied(tree, "", before);

		expect(readFileSync(join(tree, "pnpm-lock.yaml"), "utf8")).toBe(lockfile);
		expect(gitSync(tree, ["status", "--porcelain"])).toBe("");
		expect(logs).toEqual([
			`worktree ${tree} install restored pnpm-lock.yaml to its committed content`,
		]);
	});

	it("does nothing when the install changed nothing", () => {
		const before = snapshot();

		restoreInstallDirtied(tree, " in web", before);

		expect(gitSync(tree, ["status", "--porcelain"])).toBe("");
		expect(logs).toEqual([]);
	});

	it("leaves files that were modified or untracked before the install", () => {
		writeFileSync(join(tree, "package.json"), '{"edited":true}\n');
		writeFileSync(join(tree, "notes.txt"), "mine\n");
		const before = snapshot();

		restoreInstallDirtied(tree, "", before);

		expect(readFileSync(join(tree, "package.json"), "utf8")).toBe(
			'{"edited":true}\n',
		);
		expect(readFileSync(join(tree, "notes.txt"), "utf8")).toBe("mine\n");
		expect(logs).toEqual([]);
	});
});
