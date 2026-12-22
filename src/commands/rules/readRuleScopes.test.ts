import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "../../shared/db/createTestDb";
import type { Db } from "../../shared/db/Db";
import { updateUserConfig } from "../../shared/db/updateUserConfig";
import { readRuleScopes } from "./readRuleScopes";

let orm: Db | undefined;
const origin = vi.hoisted(() => ({ current: "" }));

vi.mock("../../shared/db/getDb", () => ({
	getDb: () =>
		orm ? Promise.resolve(orm) : Promise.reject(new Error("db is down")),
}));
vi.mock("../backlog/getCurrentOrigin", () => ({
	getCurrentOrigin: () => origin.current,
}));
vi.mock("../backlog/getCachedOrigin", () => ({
	getCachedOrigin: () => origin.current,
}));

const roles = {
	title: "Testing roles",
	text: "Use the switcher.",
	repos: ["github.com/org/apm-api", "github.com/org/apm-web"],
};
const root = mkdtempSync(join(tmpdir(), "rule-scopes-"));
writeFileSync(join(root, "CLAUDE.md"), "## Rules\n\n- **R1** — Be terse\n");

afterAll(() => rmSync(root, { recursive: true, force: true }));

const scopesIn = (repo: string) => {
	origin.current = repo;
	return readRuleScopes(root, join(root, ".assist.yml"));
};

describe("readRuleScopes", () => {
	beforeEach(async () => {
		({ orm } = await createTestDb());
		await updateUserConfig(orm, () => ({
			ok: true,
			result: undefined,
			config: { sharedRules: [roles] },
		}));
	});

	it("puts the shared rules reaching the repo first, with every repo they apply to", async () => {
		const scopes = await scopesIn("github.com/org/apm-web");

		expect(scopes.map(({ id }) => id)).toEqual([
			"shared",
			"repo-db",
			"claude-md:",
			"user-db",
			"user-node",
		]);
		expect(scopes[0].rules).toEqual([roles]);
	});

	it("leaves out shared rules for other repos", async () => {
		const [shared] = await scopesIn("github.com/org/assist");

		expect(shared.rules).toEqual([]);
	});

	it("reports each db group as unreadable when the db is down", async () => {
		orm = undefined;
		const scopes = await scopesIn("github.com/org/apm-web");

		expect(
			scopes.filter(({ error }) => error === "db is down").map(({ id }) => id),
		).toEqual(["shared", "repo-db", "user-db"]);
	});
});
