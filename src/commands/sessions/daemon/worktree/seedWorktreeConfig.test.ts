import { spawn } from "node:child_process";
import type * as childProcess from "node:child_process";
import { EventEmitter } from "node:events";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../../test/mothers/makeSession";
import { gitSync } from "./git";
import { holdRunUntilSeeded } from "./holdRunUntilSeeded";
import { seedWorktree } from "./seedWorktree";

const logs: string[] = [];

vi.mock("node:child_process", async (importActual) => ({
	...(await importActual<typeof childProcess>()),
	spawn: vi.fn(),
}));
vi.mock("../daemonLog", () => ({
	daemonLog: (line: string) => logs.push(line),
}));
vi.mock("./resolveInstallNode", () => ({
	resolveInstallNode: () => ({
		ok: true,
		binDir: undefined,
		description: "the login shell's default node",
	}),
}));

let root: string;
let clone: string;
let tree: string;

function write(dir: string, files: Record<string, string>): void {
	for (const [name, body] of Object.entries(files)) {
		const path = join(dir, name);
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, body);
	}
}

function commit(dir: string, files: Record<string, string>): void {
	write(dir, files);
	gitSync(dir, ["add", ...Object.keys(files)]);
	gitSync(dir, [
		"-c",
		"commit.gpgsign=false",
		"-c",
		"core.hooksPath=",
		"commit",
		"-m",
		"change",
	]);
}

function config(install: string, copy: string): string {
	return `worktree:\n  enabled: true\n  install: ${install}\n  copy: [${copy}]\n`;
}

function seed(): ReturnType<typeof vi.fn> {
	const onSeeded = vi.fn();
	seedWorktree(tree, clone, onSeeded);
	return onSeeded;
}

function waitingMessage(): string | undefined {
	const worktree = { path: tree, clone };
	const run = makeSession({ id: "21" });
	holdRunUntilSeeded(run, makeSession({ id: "20", worktree }));
	return run.seeding;
}

function copied(name: string): string | undefined {
	const path = join(tree, name);
	return existsSync(path) ? readFileSync(path, "utf8") : undefined;
}

beforeEach(() => {
	logs.length = 0;
	vi.mocked(spawn).mockReset();
	vi.mocked(spawn).mockImplementation(() => {
		const child = Object.assign(new EventEmitter(), {
			pid: 4321,
			stderr: new EventEmitter(),
		});
		queueMicrotask(() => child.emit("close", 0, null));
		return child as never;
	});
	root = mkdtempSync(join(realpathSync(tmpdir()), "seed-config-"));
	clone = join(root, "repo");
	tree = join(root, "repo-2");
	mkdirSync(clone);
	gitSync(clone, ["init", "-b", "main"]);
	gitSync(clone, ["config", "user.email", "test@example.com"]);
	gitSync(clone, ["config", "user.name", "test"]);
	commit(clone, { "README.md": "hello\n" });
	gitSync(clone, ["worktree", "add", "-b", "repo-2", tree, "main"]);
	write(clone, { "clone.env": "from clone\n", "tree.env": "from clone\n" });
});

afterEach(() => {
	rmSync(root, { recursive: true, force: true });
});

describe("seedWorktree config in a linked worktree", () => {
	it("uses the config committed only in the worktree", async () => {
		commit(tree, {
			"assist.yml": config("[api]", "tree.env"),
			"api/package.json": "{}",
			"api/pnpm-lock.yaml": "",
		});

		const onSeeded = seed();

		expect(logs).toContain(
			`worktree ${tree} installing deps in api: pnpm install --frozen-lockfile`,
		);
		expect(copied("tree.env")).toBe("from clone\n");
		expect(copied("clone.env")).toBeUndefined();
		expect(waitingMessage()).toBe(
			"Waiting for repo-2 to finish installing dependencies in api…",
		);
		await vi.waitFor(() => expect(onSeeded).toHaveBeenCalledWith({ ok: true }));
	});

	it("prefers the worktree's config when the clone's differs", () => {
		commit(clone, { "assist.yml": config("[web]", "clone.env") });
		commit(tree, {
			"assist.yml": config("false", "tree.env"),
			"package.json": "{}",
			"web/package.json": "{}",
		});

		const onSeeded = seed();

		expect(spawn).not.toHaveBeenCalled();
		expect(onSeeded).toHaveBeenCalledWith({ ok: true });
		expect(logs).toContain(
			`worktree ${tree} install not run: worktree.install is off`,
		);
		expect(copied("tree.env")).toBe("from clone\n");
		expect(copied("clone.env")).toBeUndefined();
		expect(waitingMessage()).toBe(
			"Waiting for repo-2 to finish installing dependencies…",
		);
	});

	it("falls back to the clone's config when the worktree has none", async () => {
		write(clone, { "assist.yml": config("[web]", "clone.env") });
		commit(tree, { "web/package.json": "{}", "web/package-lock.json": "{}" });

		const onSeeded = seed();

		expect(logs).toContain(`worktree ${tree} installing deps in web: npm ci`);
		expect(copied("clone.env")).toBe("from clone\n");
		expect(copied("tree.env")).toBeUndefined();
		expect(waitingMessage()).toBe(
			"Waiting for repo-2 to finish installing dependencies in web…",
		);
		await vi.waitFor(() => expect(onSeeded).toHaveBeenCalledWith({ ok: true }));
	});
});
