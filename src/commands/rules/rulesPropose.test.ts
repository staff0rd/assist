import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "../../shared/db/createTestDb";
import type { Db } from "../../shared/db/Db";
import { updateUserConfig } from "../../shared/db/updateUserConfig";
import { listRuleChanges } from "../sessions/web/ruleChanges/listRuleChanges";
import { pendingRuleChanges } from "../sessions/web/ruleChanges/pendingRuleChanges";
import { postRuleChange } from "../sessions/web/ruleChanges/postRuleChange";
import { listScopeRules } from "./listScopeRules";
import { rulesPropose } from "./rulesPropose";

let orm: Db;

vi.mock("../../shared/db/getDb", () => ({
	getDb: () => Promise.resolve(orm),
}));

vi.mock("../backlog/getCurrentOrigin", () => ({
	getCurrentOrigin: () => "github.com/org/assist",
}));

const CLAUDE_MD =
	"## Rules\n\n- **R1** — **Be terse** — Say less.\n- **R2** — **Twice** — One.\n- **R3** — **Twice** — Two.\n";

describe("proposing rule changes", () => {
	let root: string;
	let globalConfigPath: string;
	let web: Server;
	let server: string;
	let errors: string[];
	let lines: string[];

	beforeEach(async () => {
		({ orm } = await createTestDb());
		await updateUserConfig(orm, () => ({
			ok: true,
			result: undefined,
			config: {
				advice: { rules: [{ title: "Links", text: "Give the direct URL" }] },
			},
		}));
		root = mkdtempSync(join(tmpdir(), "rules-propose-"));
		mkdirSync(join(root, ".git"));
		writeFileSync(join(root, "CLAUDE.md"), CLAUDE_MD);
		globalConfigPath = join(root, ".assist.yml");
		web = createServer((req, res) => void postRuleChange(req, res));
		await new Promise<void>((resolve) =>
			web.listen(0, "127.0.0.1", () => resolve()),
		);
		server = `http://127.0.0.1:${(web.address() as AddressInfo).port}`;
		errors = [];
		lines = [];
		vi.spyOn(console, "error").mockImplementation((line) => {
			errors.push(String(line));
		});
		vi.spyOn(console, "log").mockImplementation((line) => {
			lines.push(String(line));
		});
		process.exitCode = undefined;
	});

	afterEach(async () => {
		await new Promise((resolve) => web.close(resolve));
		pendingRuleChanges.clear();
		vi.restoreAllMocks();
		process.exitCode = undefined;
		rmSync(root, { recursive: true, force: true });
	});

	const propose = (
		rule: string,
		edit?: { title?: string; text?: string },
		scope = "claude-md:",
	) =>
		rulesPropose(rule, { scope, path: root, server }, edit, globalConfigPath);

	function expectRefused(reason: string) {
		expect(process.exitCode).toBe(1);
		expect(errors.join("\n")).toContain(reason);
	}

	it("files an edit by code, keeping the title, and writes nothing", async () => {
		await propose("R1", { text: "Say nothing." });

		expect(process.exitCode).toBeUndefined();
		expect(listRuleChanges(root).map(({ change }) => change)).toEqual([
			{
				kind: "edit",
				scopeId: "claude-md:",
				rule: { code: "R1", title: "Be terse", text: "Say less." },
				to: "claude-md:",
				title: "Be terse",
				text: "Say nothing.",
			},
		]);
		expect(readFileSync(join(root, "CLAUDE.md"), "utf8")).toBe(CLAUDE_MD);
	});

	it("points a shared rule at its own commands", async () => {
		await propose("Links", undefined, "shared");

		expectRefused("assist rules shared edit");
	});

	it("files a delete of an advice.rules entry by title", async () => {
		await propose("Links", undefined, "user-db");

		expect(process.exitCode).toBeUndefined();
		expect(listRuleChanges(root).map(({ change }) => change)).toEqual([
			{
				kind: "delete",
				scopeId: "user-db",
				rule: { title: "Links", text: "Give the direct URL" },
			},
		]);
	});

	it("refuses a missing rule", async () => {
		await propose("R9");

		expectRefused('No rule in claude-md: has the title or code "R9"');
		expect(listRuleChanges(root)).toEqual([]);
	});

	it("refuses an unknown scope, naming the real ones", async () => {
		await propose("R1", undefined, "nowhere");

		expectRefused(
			"Unknown scope nowhere; expected one of repo-db, claude-md:, user-db, user-node",
		);
	});

	it("refuses a title shared by several rules, listing them", async () => {
		await propose("Twice");

		expectRefused('"Twice" matches 2 rules in claude-md:');
		expectRefused("R3: Two.");
		expect(listRuleChanges(root)).toEqual([]);
	});

	it("refuses a rule that already has a pending change", async () => {
		await propose("R1");
		await propose("R1", { text: "Say nothing." });

		expectRefused("That rule already has a change awaiting approval");
		expect(listRuleChanges(root)).toHaveLength(1);
	});

	it.each([
		[{}, "Pass --text, --title or both"],
		[{ text: "Say less." }, "The rule already has that title and text"],
	])("refuses an edit that changes nothing: %j", async (edit, reason) => {
		await propose("R1", edit);

		expectRefused(reason);
		expect(listRuleChanges(root)).toEqual([]);
	});

	it("reports an unreachable web server", async () => {
		await new Promise((resolve) => web.close(resolve));

		await propose("R1");

		expectRefused(`Could not reach the assist web server at ${server}`);
	});

	it("lists advice.rules under the scope ids propose accepts", async () => {
		await listScopeRules(root, globalConfigPath);

		const output = lines.join("\n");
		expect(output).toMatch(
			/repo-db[^]*user-db[^]*Links[^]*Give the direct URL[^]*user-node/,
		);
		expect(output).not.toContain("claude-md");
	});
});
