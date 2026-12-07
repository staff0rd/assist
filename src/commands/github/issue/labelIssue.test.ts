import { execFileSync as execFileSyncFn } from "node:child_process";
import { Command } from "commander";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../../test/mocks/childProcessMock";

const execFileSync = vi.mocked(execFileSyncFn);

vi.mock("node:child_process", async () =>
	(
		await vi.importActual<typeof childProcessMockModule>(
			"../../../test/mocks/childProcessMock",
		)
	).childProcessMock(),
);
vi.mock("../../prs/shared", () => ({
	getRepoInfo: () => ({ org: "acme", repo: "widgets" }),
}));

import { labelIssue } from "./labelIssue";
import { registerLabelIssue } from "./registerLabelIssue";

let logged: string[] = [];
let errors: string[] = [];

beforeEach(() => {
	execFileSync.mockReset();
	execFileSync.mockReturnValue("");
	logged = [];
	errors = [];
	vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => {
		logged.push(args.join(" "));
	});
	vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
		errors.push(args.join(" "));
	});
	vi.spyOn(process, "exit").mockImplementation((() => {
		throw new Error("process.exit");
	}) as never);
});

function parseLabelArgs(args: string[]) {
	const issue = new Command("issue").exitOverride();
	registerLabelIssue(issue);
	const label = issue.commands.find((c) => c.name() === "label");
	label?.action(() => {});
	issue.parse(["label", ...args], { from: "user" });
	return { number: label?.args[0], options: label?.opts() };
}

describe("label argument parsing", () => {
	it("collects repeated --add and --remove flags and -R", () => {
		const { number, options } = parseLabelArgs([
			"7",
			"-R",
			"other/thing",
			"--add",
			"reconcile",
			"--add",
			"sprint-backlog",
			"--remove",
			"refine",
		]);

		expect(number).toBe("7");
		expect(options).toEqual({
			repo: "other/thing",
			add: ["reconcile", "sprint-backlog"],
			remove: ["refine"],
		});
	});

	it("defaults --add and --remove to empty lists", () => {
		expect(parseLabelArgs(["7"]).options).toEqual({ add: [], remove: [] });
	});
});

describe("labelIssue", () => {
	it("adds and removes labels on the issue in the current repo", () => {
		labelIssue("7", { add: ["reconcile", "bug"], remove: ["refine"] });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"edit",
				"7",
				"--repo",
				"acme/widgets",
				"--add-label",
				"reconcile",
				"--add-label",
				"bug",
				"--remove-label",
				"refine",
			],
			expect.anything(),
		);
		expect(logged).toEqual([
			"acme/widgets#7: added reconcile, bug; removed refine",
		]);
	});

	it("only removes when --add is absent", () => {
		labelIssue("7", { repo: "other/thing", remove: ["refine"] });

		expect(execFileSync).toHaveBeenCalledWith(
			"gh",
			[
				"issue",
				"edit",
				"7",
				"--repo",
				"other/thing",
				"--remove-label",
				"refine",
			],
			expect.anything(),
		);
		expect(logged).toEqual(["other/thing#7: removed refine"]);
	});

	it("prints usage and exits 1 with neither --add nor --remove", () => {
		expect(() => labelIssue("7", { add: [], remove: [] })).toThrow(
			"process.exit",
		);
		expect(process.exit).toHaveBeenCalledWith(1);
		expect(errors.join("\n")).toContain("Usage: assist github issue label");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("prints usage and exits 1 for an invalid number", () => {
		expect(() => labelIssue("nonsense", { add: ["bug"] })).toThrow(
			"process.exit",
		);
		expect(errors.join("\n")).toContain("Usage: assist github issue label");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("prints the gh error and exits 1 when gh fails", () => {
		execFileSync.mockImplementation(() => {
			throw new Error("HTTP 404");
		});

		expect(() => labelIssue("7", { add: ["bug"] })).toThrow("process.exit");
		expect(process.exit).toHaveBeenCalledWith(1);
		expect(errors.join("\n")).toContain(
			"Could not change labels on acme/widgets#7",
		);
		expect(logged).toEqual([]);
	});
});
