import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadProjectConfig, saveConfig } from "./loadConfig";
import { applyConfigSet } from "../commands/config/applyConfigSet";
import { applyConfigUnset } from "../commands/config/applyConfigUnset";
import {
	loadConfigFrom,
	projectConfigPathFrom,
	projectConfigWritePathFrom,
} from "./loadConfigFrom";
import { loadRawYaml } from "./loadRawYaml";
import { writeRepoConfigCache } from "./writeRepoConfigCache";

let base: string;
let clone: string;
let worktree: string;

function writeConfig(root: string, body: string): string {
	const path = join(root, "assist.yml");
	writeFileSync(path, body);
	return path;
}

beforeEach(() => {
	base = mkdtempSync(join(tmpdir(), "project-config-"));
	clone = join(base, "repo");
	const gitDir = join(clone, ".git", "worktrees", "repo-2");
	mkdirSync(gitDir, { recursive: true });
	writeFileSync(join(gitDir, "commondir"), "../..\n");
	worktree = join(base, "repo-2");
	mkdirSync(worktree, { recursive: true });
	writeFileSync(join(worktree, ".git"), `gitdir: ${gitDir}\n`);
});

afterEach(() => {
	rmSync(base, { recursive: true, force: true });
});

describe("projectConfigPathFrom", () => {
	it("uses the clone's config when the worktree has none", () => {
		const cloneConfig = writeConfig(clone, "prs:\n  required: true\n");

		expect(projectConfigPathFrom(worktree)).toBe(cloneConfig);
	});

	it("prefers the worktree's own config when it has one", () => {
		writeConfig(clone, "prs:\n  required: true\n");
		const own = writeConfig(worktree, "prs:\n  required: false\n");

		expect(projectConfigPathFrom(worktree)).toBe(own);
	});

	it("leaves a plain directory resolving to its own config path", () => {
		const loose = join(base, "loose");
		mkdirSync(loose, { recursive: true });

		expect(projectConfigPathFrom(loose)).toBe(join(loose, "assist.yml"));
	});
});

describe("user (db) layer", () => {
	afterEach(() => {
		writeRepoConfigCache({});
	});

	it("sits below ~/.assist.yml and the repo's assist.yml", () => {
		writeRepoConfigCache(
			{},
			{ commit: { push: true, pull: true }, prs: { required: true } },
		);
		const global = writeConfig(base, "commit:\n  pull: false\n");
		writeConfig(clone, "prs:\n  required: false\n");

		const config = loadConfigFrom(clone, global);

		expect(config.commit.push).toBe(true);
		expect(config.commit.pull).toBe(false);
		expect(config.prs?.required).toBe(false);
	});

	it("ignores keys a newer node added that this version does not know", () => {
		writeRepoConfigCache(
			{},
			{
				fromNewerNode: { a: 1 },
				prs: { required: true, fromNewerNode: true },
			},
		);
		const global = writeConfig(base, "");

		const config = loadConfigFrom(clone, global);

		expect(config.prs?.required).toBe(true);
	});

	it("still rejects unknown keys in the node's own config", () => {
		const global = writeConfig(base, "notAKey: 1\n");

		expect(() => loadConfigFrom(clone, global)).toThrow();
	});

	it("concatenates advice.rules with user (db) entries first", () => {
		const rule = (title: string) => ({ title, text: `${title} text` });
		writeRepoConfigCache({}, { advice: { rules: [rule("from db")] } });
		const global = writeConfig(
			base,
			"advice:\n  rules:\n    - title: from node\n      text: from node text\n",
		);
		writeConfig(
			clone,
			"advice:\n  rules:\n    - title: from repo\n      text: from repo text\n",
		);

		const config = loadConfigFrom(clone, global);

		expect(config.advice?.rules?.map((r) => r.title)).toEqual([
			"from db",
			"from node",
			"from repo",
		]);
	});
});

describe("project config reads and writes from a worktree", () => {
	it("reads the clone's config the worktree inherits", () => {
		writeConfig(clone, "prs:\n  required: true\n");

		expect(loadProjectConfig(worktree)).toEqual({ prs: { required: true } });
	});

	it("writes the worktree's own config, starting from the clone's", () => {
		writeConfig(clone, "prs:\n  required: true\n");

		const config = loadProjectConfig(worktree);
		saveConfig({ ...config, commit: { push: true } }, worktree);

		expect(loadRawYaml(join(worktree, "assist.yml"))).toEqual({
			prs: { required: true },
			commit: { push: true },
		});
		expect(loadProjectConfig(clone)).toEqual({ prs: { required: true } });
	});

	it("mirrors the clone's .claude/assist.yml location", () => {
		mkdirSync(join(clone, ".claude"), { recursive: true });
		writeFileSync(
			join(clone, ".claude", "assist.yml"),
			"prs:\n  required: true\n",
		);

		expect(projectConfigWritePathFrom(join(worktree, "src"))).toBe(
			join(worktree, ".claude", "assist.yml"),
		);
		saveConfig(loadProjectConfig(worktree), worktree);

		expect(projectConfigPathFrom(worktree)).toBe(
			join(worktree, ".claude", "assist.yml"),
		);
	});

	it("config set and unset from a worktree write the worktree's file", () => {
		writeConfig(clone, "prs:\n  required: true\n");

		applyConfigSet("commit.push", true, false, worktree);
		applyConfigUnset("prs.required", false, worktree);

		expect(loadRawYaml(join(worktree, "assist.yml"))).toEqual({
			commit: { push: true },
		});
		expect(loadProjectConfig(clone)).toEqual({ prs: { required: true } });
	});

	it("still reads the clone's config while the worktree has none", () => {
		writeConfig(clone, "prs:\n  required: true\n");

		expect(existsSync(join(worktree, "assist.yml"))).toBe(false);
		expect(
			loadConfigFrom(worktree, join(base, "no-global.yml")).prs?.required,
		).toBe(true);
	});
});

describe("loadConfigFrom news config", () => {
	const missingGlobal = () => join(base, "no-global.yml");

	it("leaves news.showInNav unset by default", () => {
		writeConfig(clone, "prs:\n  required: true\n");

		expect(loadConfigFrom(clone, missingGlobal()).news).toBeUndefined();
	});

	it("loads news.showInNav", () => {
		writeConfig(clone, "news:\n  showInNav: true\n");

		expect(loadConfigFrom(clone, missingGlobal()).news).toEqual({
			showInNav: true,
		});
	});

	it("drops a legacy news.feeds value and keeps news.showInNav", () => {
		writeConfig(
			clone,
			"news:\n  feeds:\n    - https://example.com/feed\n  showInNav: true\n",
		);

		expect(loadConfigFrom(clone, missingGlobal()).news).toEqual({
			showInNav: true,
		});
	});

	it("defaults news.showInNav to false when only legacy feeds remain", () => {
		writeConfig(clone, "news:\n  feeds:\n    - https://example.com/feed\n");

		expect(loadConfigFrom(clone, missingGlobal()).news).toEqual({
			showInNav: false,
		});
	});
});

describe("loadConfigFrom retired sessions keys", () => {
	it("loads a config that still sets the float-waiting and parking keys", () => {
		writeConfig(
			clone,
			"sessions:\n  nodeName: pc\n  floatWaiting: false\n  floatWaitingAfterMs: 15000\n  parkWaitingAfterMs: 600000\n",
		);

		const sessions = loadConfigFrom(clone, join(base, "no-global.yml"))
			.sessions as Record<string, unknown>;

		expect(sessions.nodeName).toBe("pc");
		expect(sessions).not.toHaveProperty("floatWaiting");
		expect(sessions).not.toHaveProperty("floatWaitingAfterMs");
		expect(sessions).not.toHaveProperty("parkWaitingAfterMs");
	});
});

describe("loadConfigFrom retired transcript config", () => {
	it("fails naming the transcript key when an assist.yml still sets it", () => {
		writeConfig(
			clone,
			"transcript:\n  vttDir: vtt\n  transcriptsDir: transcripts\n  summaryDir: summaries\n",
		);

		expect(() => loadConfigFrom(clone, join(base, "no-global.yml"))).toThrow(
			/"transcript"/,
		);
	});
});
