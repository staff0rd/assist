import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerCreateIssue } from "../../github/issue/registerCreateIssue";
import {
	previewCommandKey,
	recordPreviewCommandKey,
} from "./previewCommandKey";

const requestedKeys = vi.hoisted((): (string | undefined)[] => []);

vi.mock("./requestPreviewDecision", () => ({
	requestPreviewDecision: async () => {
		requestedKeys.push(previewCommandKey.value);
		return { decision: "approve" };
	},
}));
vi.mock("../../github/issue/runGhIssueCreate", () => ({
	runGhIssueCreate: () => "https://github.com/acme/widgets/issues/7",
}));
vi.mock("../../prs/shared", () => ({
	getRepoInfo: () => ({ org: "acme", repo: "widgets" }),
}));

function run(argv: string[]): string | undefined {
	const program = new Command().name("assist");
	program.hook("preAction", (_root, action) => recordPreviewCommandKey(action));
	const prs = program.command("prs");
	prs.command("wontfix <comment-id> <reason>").action(() => {});
	prs.command("review-reply <review-id> <body>").action(() => {});
	program
		.command("ask")
		.option("--title <title>")
		.action(() => {});
	previewCommandKey.value = undefined;
	program.parse(argv, { from: "user" });
	return previewCommandKey.value;
}

describe("recordPreviewCommandKey", () => {
	it("keys a command by its path and target, not its free text", () => {
		expect(run(["prs", "wontfix", "11", "out of scope"])).toBe(
			"prs wontfix 11",
		);
		expect(run(["prs", "wontfix", "11", "revised"])).toBe("prs wontfix 11");
		expect(run(["prs", "review-reply", "42", "-"])).toBe("prs review-reply 42");
	});

	it("keys a command without arguments by its path", () => {
		expect(run(["ask", "--title", "Plan"])).toBe("ask");
	});
});

describe("github issue create preview key", () => {
	async function issueKey(...options: string[]): Promise<string | undefined> {
		const program = new Command().name("assist");
		program.hook("preAction", (_root, action) =>
			recordPreviewCommandKey(action),
		);
		registerCreateIssue(program.command("github").command("issue"));
		await program.parseAsync(
			["github", "issue", "create", "--body", "Details", ...options],
			{ from: "user" },
		);
		return requestedKeys.at(-1);
	}

	beforeEach(() => {
		requestedKeys.length = 0;
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "s1");
		vi.stubEnv(
			"ASSIST_STORE_DIR",
			mkdtempSync(join(tmpdir(), "assist-preview-key-")),
		);
		vi.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	it("differs for different titles", async () => {
		expect(await issueKey("--title", "A")).toBe(
			"github issue create acme/widgets A",
		);
		expect(await issueKey("--title", "B")).toBe(
			"github issue create acme/widgets B",
		);
	});

	it("differs for the same title in different repos", async () => {
		expect(await issueKey("--title", "A", "-R", "acme/gadgets")).toBe(
			"github issue create acme/gadgets A",
		);
	});

	it("matches when the same title and repo are re-run", async () => {
		const first = await issueKey("--title", "A");

		expect(await issueKey("--title", "A", "--body", "Revised")).toBe(first);
		expect(await issueKey("--title", "A", "-R", "Acme/Widgets")).toBe(first);
	});
});
