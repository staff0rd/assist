import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "../../../shared/db/createTestDb";
import type { Db } from "../../../shared/db/Db";
import { readUserConfig } from "../../../shared/db/readUserConfig";
import { updateUserConfig } from "../../../shared/db/updateUserConfig";
import { readUserConfigCache } from "../../../shared/readUserConfigCache";
import { seedRepoConfigs } from "../../../test/mothers/seedRepoConfigs";
import type * as currentOriginModule from "../../backlog/getCurrentOrigin";
import type { PreviewRequest } from "../../sessions/shared/requestPreviewDecision";
import { addSharedRule } from "./addSharedRule";
import { deleteSharedRule } from "./deleteSharedRule";
import { editSharedRule } from "./editSharedRule";
import { listSharedRules } from "./listSharedRules";

let orm: Db;

vi.mock("../../../shared/db/getDb", () => ({
	getDb: () => Promise.resolve(orm),
}));

vi.mock("../../backlog/getCurrentOrigin", async (importOriginal) => ({
	...(await importOriginal<typeof currentOriginModule>()),
	getCurrentOrigin: () => "github.com/org/here",
}));

const requestPreviewDecision = vi.hoisted(() => vi.fn());
vi.mock("../../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision,
}));

const promptConfirm = vi.hoisted(() => vi.fn());
vi.mock("../../../shared/promptConfirm", () => ({ promptConfirm }));

const api = "github.com/org/apm-api";
const web = "github.com/org/apm-web";
const existing = {
	title: "Roles",
	text: "Test as\n\neach role.",
	repos: [api],
};

const stored = async () => (await readUserConfig(orm)).sharedRules;
const preview = (): PreviewRequest => requestPreviewDecision.mock.calls[0][0];

describe("shared rule commands", () => {
	let logs: string[];

	beforeEach(async () => {
		({ orm } = await createTestDb());
		await updateUserConfig(orm, () => ({
			ok: true,
			config: { commit: { push: true }, sharedRules: [existing] },
			result: undefined,
		}));
		await seedRepoConfigs(orm, { [web]: { commit: { pull: true } } });
		logs = [];
		vi.spyOn(console, "log").mockImplementation((...a) => {
			logs.push(a.join(" "));
		});
		vi.spyOn(console, "error").mockImplementation(() => {});
		vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
			throw new Error(`exit ${code}`);
		}) as never);
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "s1");
		requestPreviewDecision.mockReset();
		requestPreviewDecision.mockResolvedValue({ decision: "approve" });
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	it("adds a rule for the named repos, keeping the rest of user (db)", async () => {
		await addSharedRule("Seeds", {
			text: "Run seeds.",
			repo: ["apm-web", "."],
		});

		const added = {
			title: "Seeds",
			text: "Run seeds.",
			repos: [web, "github.com/org/here"],
		};
		expect(preview().kind).toBe("rule");
		expect(preview().previousBody).toBeUndefined();
		expect(preview().body).toContain("Run seeds.");
		expect(preview().body).toContain(`- \`${web}\`\n- \`github.com/org/here\``);
		expect(await readUserConfig(orm)).toEqual({
			commit: { push: true },
			sharedRules: [existing, added],
		});
		expect(readUserConfigCache().sharedRules).toEqual([existing, added]);
	});

	it("changes text and repos as one change, sending the rule it replaces", async () => {
		await editSharedRule("roles", {
			text: "Use the role switcher.",
			addRepo: ["org/apm-web"],
			removeRepo: ["apm-api"],
		});

		expect(requestPreviewDecision).toHaveBeenCalledTimes(1);
		const shown = (repo: string, text: string) =>
			`**Title:** Roles\n\n**Applies to:**\n\n- \`${repo}\`\n\n**Text:**\n\n${text}`;
		expect(preview().body).toBe(shown(web, "Use the role switcher."));
		expect(preview().previousBody).toBe(shown(api, existing.text));
		expect(await stored()).toEqual([
			{ title: "Roles", text: "Use the role switcher.", repos: [web] },
		]);
	});

	it("shows the full text when only repos change", async () => {
		await editSharedRule("Roles", { addRepo: ["apm-web"] });

		expect(preview().body).toContain("**Text:**\n\nTest as\n\neach role.");
		expect(await stored()).toEqual([{ ...existing, repos: [api, web] }]);
	});

	it("shows the text and repos before deleting", async () => {
		await deleteSharedRule("Roles");

		expect(preview().body).toContain(existing.text);
		expect(preview().body).toContain(api);
		expect(preview().previousBody).toBeUndefined();
		expect(await stored()).toEqual([]);
	});

	it.each([
		["add", () => addSharedRule("New", { text: "x", repo: ["."] })],
		["edit", () => editSharedRule("Roles", { text: "x" })],
		["delete", () => deleteSharedRule("Roles")],
	])("writes nothing when %s is rejected", async (_, run) => {
		requestPreviewDecision.mockResolvedValue({ decision: "reject" });

		await expect(run()).rejects.toThrow("exit 1");
		expect(await stored()).toEqual([existing]);
	});

	it("spells out the change when confirming in a terminal", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		const tty = process.stdin.isTTY;
		process.stdin.isTTY = true;
		promptConfirm.mockResolvedValue(false);

		await editSharedRule("Roles", {
			title: "Role switch",
			addRepo: ["org/apm-web"],
			removeRepo: ["apm-api"],
		});
		process.stdin.isTTY = tty;

		const shown = logs.join("\n");
		expect(shown).toContain("**Title:** Role switch (was: Roles)");
		expect(shown).toContain(`- \`${web}\` — **added**`);
		expect(shown).toContain(`**Removed from:**\n\n- \`${api}\``);
		expect(await stored()).toEqual([existing]);
	});

	it("refuses to write with nobody to approve it", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		const tty = process.stdin.isTTY;
		process.stdin.isTTY = false;
		try {
			await expect(deleteSharedRule("Roles")).rejects.toThrow("approval");
		} finally {
			process.stdin.isTTY = tty;
		}
		expect(await stored()).toEqual([existing]);
	});

	it("refuses when the rule changed while awaiting approval", async () => {
		const newer = { ...existing, text: "Newer" };
		requestPreviewDecision.mockImplementation(async () => {
			await updateUserConfig(orm, () => ({
				ok: true,
				config: { sharedRules: [newer] },
				result: undefined,
			}));
			return { decision: "approve" };
		});

		await expect(editSharedRule("Roles", { text: "Mine" })).rejects.toThrow(
			"has changed",
		);
		expect(await stored()).toEqual([newer]);
	});

	it.each([
		[
			"a duplicate title",
			() => addSharedRule("roles", { text: "x", repo: ["."] }),
			"already exists",
		],
		[
			"an unknown repo",
			() => addSharedRule("New", { text: "x", repo: ["nope"] }),
			"No known repo",
		],
		[
			"dropping the last repo",
			() => editSharedRule("Roles", { removeRepo: ["apm-api"] }),
			"at least one repo",
		],
		["no change", () => editSharedRule("Roles", {}), "Nothing to change"],
		["an unknown title", () => deleteSharedRule("Nope"), "Roles"],
	])("refuses %s before opening a preview", async (_, run, message) => {
		await expect(run()).rejects.toThrow(message);
		expect(requestPreviewDecision).not.toHaveBeenCalled();
	});

	it("lists each rule's repos, with the text on --full", async () => {
		await listSharedRules();
		expect(logs.join("\n")).toContain(api);
		expect(logs.join("\n")).not.toContain("each role.");

		await listSharedRules({ full: true });
		expect(logs.join("\n")).toContain("each role.");
	});
});
