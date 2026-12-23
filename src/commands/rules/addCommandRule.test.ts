import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rulesAdd } from "./rulesAdd";
import type { UserRuleOptions } from "./userRuleOptionsError";

const requestPreviewDecision = vi.hoisted(() => vi.fn());
vi.mock("../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision,
}));

const command = join("agent", "commands", "design.md");
const before = "## Step 4\n\n- Load the skill\n- Publish it\n";
const after =
	"## Step 4\n\n- Load the skill\n- In /design, never screenshot artifacts\n- Publish it\n";
const rule = "In /design, never screenshot artifacts";

let root: string;
let output: string[];

const read = () => readFileSync(join(root, command), "utf8");
const add = (options: UserRuleOptions = {}, text = rule) =>
	rulesAdd(
		text,
		{ command, after: "Load the skill", ...options },
		join(root, ".assist.yml"),
		root,
	);

function expectRefused(message: string): void {
	expect(requestPreviewDecision).not.toHaveBeenCalled();
	expect(process.exitCode).toBe(1);
	expect(output.join("\n")).toContain(message);
	expect(read()).toBe(before);
}

describe("addCommandRule", () => {
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "command-rule-"));
		mkdirSync(join(root, ".git"));
		mkdirSync(join(root, "agent", "commands"), { recursive: true });
		writeFileSync(join(root, command), before);
		output = [];
		const capture = (...a: unknown[]) => {
			output.push(a.join(" "));
		};
		vi.spyOn(console, "error").mockImplementation(capture);
		vi.spyOn(console, "log").mockImplementation(capture);
		vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
			throw new Error(`exit ${code}`);
		}) as never);
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "s1");
		requestPreviewDecision.mockReset();
	});

	afterEach(() => {
		rmSync(root, { recursive: true, force: true });
		process.exitCode = undefined;
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	it("previews the exact text, file and preceding line, then writes on approval", async () => {
		let whileOpen: string | undefined;
		requestPreviewDecision.mockImplementation(async () => {
			whileOpen = read();
			return { decision: "approve" };
		});

		await add();

		expect(whileOpen).toBe(before);
		const request = requestPreviewDecision.mock.calls[0][0];
		expect(request.kind).toBe("rule");
		expect(request.body).toContain(`**Rule:** - ${rule}`);
		expect(request.body).toContain(
			`**Lands in:** \`${command}\`, as a new list item after this line:\n\n> - Load the skill`,
		);
		expect(read()).toBe(after);
		expect(output.join("\n")).toContain(command);
	});

	it("leaves the file unchanged on rejection, printing the reason and comments", async () => {
		requestPreviewDecision.mockResolvedValue({
			decision: "reject",
			reason: "Too broad",
			comments: [
				{ quote: "never", note: "unless asked" },
				{ quote: "artifacts", note: "published ones" },
			],
		});

		await expect(add()).rejects.toThrow("exit 1");

		expect(read()).toBe(before);
		for (const text of ["Too broad", "unless asked", "published ones"])
			expect(output.join("\n")).toContain(text);
	});

	it("writes without a preview outside a web session", async () => {
		vi.stubEnv("ASSIST_SESSION", "");

		await add();

		expect(requestPreviewDecision).not.toHaveBeenCalled();
		expect(read()).toBe(after);
	});

	it("resolves a repo-relative file from a subdirectory", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		mkdirSync(join(root, "src"));

		await rulesAdd(
			rule,
			{ command, after: "Load the skill" },
			join(root, ".assist.yml"),
			join(root, "src"),
		);

		expect(read()).toBe(after);
	});

	it.each<[string, UserRuleOptions, string]>([
		["a missing file", { command: "agent/commands/no.md" }, "does not exist"],
		[
			"a file that is not a command",
			{ command: "CLAUDE.md" },
			"not a command or skill file",
		],
		["an absent placement line", { after: "nowhere" }, "no line contains"],
		["an ambiguous placement line", { after: "- " }, "matches 2 lines"],
		["no --after", { after: undefined }, "go together"],
		["no --command", { command: undefined }, "go together"],
		["--scope", { scope: "." }, "cannot be combined with --scope"],
		["--user", { user: true }, "cannot be combined with --user"],
		["--node", { node: true }, "cannot be combined with --node"],
		["--repo", { repo: true }, "cannot be combined with --repo"],
		["--title", { title: "Shots" }, "drop --title"],
	])("refuses %s before opening a preview", async (_, options, message) => {
		writeFileSync(join(root, "CLAUDE.md"), "Load the skill\n");

		await add(options);

		expectRefused(message);
	});

	it("refuses rule text spanning several lines", async () => {
		await add({}, "One\nTwo");

		expectRefused("single line");
	});

	it.each([
		["gone", "## Step 4\n\n- Publish it\n"],
		["reworded", "## Step 4\n\n- Load the skill first\n"],
		["now ambiguous", `${before}- Load the skill\n`],
	])(
		"writes nothing when the approved line is %s after approval",
		async (_, changed) => {
			requestPreviewDecision.mockImplementation(async () => {
				writeFileSync(join(root, command), changed);
				return { decision: "approve" };
			});

			await add();

			expect(read()).toBe(changed);
			expect(process.exitCode).toBe(1);
			expect(output.join("\n")).toContain("changed while the preview was open");
		},
	);

	it("keeps unrelated edits made while the preview was open", async () => {
		requestPreviewDecision.mockImplementation(async () => {
			writeFileSync(join(root, command), `Intro\n\n${before}`);
			return { decision: "approve" };
		});

		await add();

		expect(read()).toBe(`Intro\n\n${after}`);
	});
});
