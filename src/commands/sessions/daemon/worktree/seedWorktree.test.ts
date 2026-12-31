import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../../test/mocks/childProcessMock";
import { seedWorktree } from "./seedWorktree";
import { worktreeConfigFor } from "./worktreeConfigFor";

const logs: string[] = [];

vi.mock("node:child_process", async () =>
	(
		await vi.importActual<typeof childProcessMockModule>(
			"../../../../test/mocks/childProcessMock",
		)
	).childProcessMock(),
);
vi.mock("../daemonLog", () => ({
	daemonLog: (line: string) => logs.push(line),
}));
vi.mock("./worktreeConfigFor", () => ({ worktreeConfigFor: vi.fn() }));
vi.mock("./resolveInstallNode", () => ({
	resolveInstallNode: () => ({
		ok: true,
		binDir: undefined,
		description: "the login shell's default node",
	}),
}));

const spawnMock = vi.mocked(spawn);
let clone: string;
let tree: string;

function touch(dir: string, ...names: string[]): void {
	for (const name of names) writeFileSync(join(dir, name), "");
}

function configureInstall(install: boolean | string | string[]): void {
	vi.mocked(worktreeConfigFor).mockReturnValue({
		enabled: true,
		trunk: false,
		install,
		commitBeforeManualChecks: false,
		copy: [],
	});
}

function seed(): ReturnType<typeof vi.fn> {
	const onSeeded = vi.fn();
	seedWorktree(tree, clone, onSeeded);
	return onSeeded;
}

beforeEach(() => {
	logs.length = 0;
	clone = mkdtempSync(join(tmpdir(), "seed-clone-"));
	tree = mkdtempSync(join(tmpdir(), "seed-tree-"));
	configureInstall(true);
	spawnMock.mockReset();
	spawnMock.mockImplementation(() => {
		const child = Object.assign(new EventEmitter(), {
			pid: 4321,
			stderr: new EventEmitter(),
		});
		queueMicrotask(() => child.emit("close", 0, null));
		return child as never;
	});
});

afterEach(() => {
	rmSync(clone, { recursive: true, force: true });
	rmSync(tree, { recursive: true, force: true });
});

describe("seedWorktree", () => {
	it("installs the worktree's deps when the clone has only a README.md", async () => {
		touch(clone, "README.md");
		touch(tree, "README.md", "package.json", "pnpm-lock.yaml");

		const onSeeded = seed();

		expect(logs).toContain(
			`worktree ${tree} installing deps: pnpm install --frozen-lockfile`,
		);
		expect(spawnMock).toHaveBeenCalledTimes(1);
		await vi.waitFor(() => expect(onSeeded).toHaveBeenCalledWith({ ok: true }));
	});

	it("matches the worktree's lockfile type when the clone's differs", async () => {
		touch(clone, "package.json", "pnpm-lock.yaml");
		touch(tree, "package.json", "package-lock.json");

		const onSeeded = seed();

		expect(logs).toContain(`worktree ${tree} installing deps: npm ci`);
		await vi.waitFor(() => expect(onSeeded).toHaveBeenCalledWith({ ok: true }));
	});

	it("logs that the worktree has no package.json when only the clone does", () => {
		touch(clone, "package.json", "package-lock.json");

		const onSeeded = seed();

		expect(spawnMock).not.toHaveBeenCalled();
		expect(onSeeded).toHaveBeenCalledWith({ ok: true });
		expect(logs).toEqual([
			`worktree ${tree} install not run: no package.json in the worktree`,
		]);
	});

	it.each([[false], [""], [[]]])(
		"logs that worktree.install is off when it is %j",
		(install) => {
			touch(tree, "package.json", "package-lock.json");
			configureInstall(install);

			const onSeeded = seed();

			expect(spawnMock).not.toHaveBeenCalled();
			expect(onSeeded).toHaveBeenCalledWith({ ok: true });
			expect(logs).toEqual([
				`worktree ${tree} install not run: worktree.install is off`,
			]);
		},
	);
});
