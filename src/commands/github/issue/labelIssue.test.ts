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
	return { numbers: label?.processedArgs[0], options: label?.opts() };
}

describe("label argument parsing", () => {
	it("collects repeated --add and --remove flags and -R", () => {
		const { numbers, options } = parseLabelArgs([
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

		expect(numbers).toEqual(["7"]);
		expect(options).toEqual({
			repo: "other/thing",
			add: ["reconcile", "sprint-backlog"],
			remove: ["refine"],
		});
	});

	it("accepts several issue numbers", () => {
		expect(parseLabelArgs(["7", "8", "9", "--add", "bug"]).numbers).toEqual([
			"7",
			"8",
			"9",
		]);
	});

	it("defaults --add and --remove to empty lists", () => {
		expect(parseLabelArgs(["7"]).options).toEqual({ add: [], remove: [] });
	});
});

describe("labelIssue", () => {
	it("adds and removes labels on the issue in the current repo", () => {
		labelIssue(["7"], { add: ["reconcile", "bug"], remove: ["refine"] });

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
		labelIssue(["7"], { repo: "other/thing", remove: ["refine"] });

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
		expect(() => labelIssue(["7"], { add: [], remove: [] })).toThrow(
			"process.exit",
		);
		expect(process.exit).toHaveBeenCalledWith(1);
		expect(errors.join("\n")).toContain("Usage: assist github issue label");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("prints usage and exits 1 for an invalid number", () => {
		expect(() => labelIssue(["nonsense"], { add: ["bug"] })).toThrow(
			"process.exit",
		);
		expect(errors.join("\n")).toContain("Usage: assist github issue label");
		expect(execFileSync).not.toHaveBeenCalled();
	});

	it("prints the gh error and exits 1 when gh fails", () => {
		execFileSync.mockImplementation(() => {
			throw new Error("HTTP 404");
		});

		expect(() => labelIssue(["7"], { add: ["bug"] })).toThrow("process.exit");
		expect(process.exit).toHaveBeenCalledWith(1);
		expect(errors.join("\n")).toContain(
			"Could not change labels on acme/widgets#7",
		);
		expect(logged).toEqual([]);
	});

	it("applies the same change to every listed issue, one line each", () => {
		labelIssue(["7", "8", "9"], { add: ["reconcile"], remove: ["refine"] });

		expect(execFileSync).toHaveBeenCalledTimes(3);
		expect(
			execFileSync.mock.calls.map(([, args]) => (args as string[])[2]),
		).toEqual(["7", "8", "9"]);
		expect(logged).toEqual([
			"acme/widgets#7: added reconcile; removed refine",
			"acme/widgets#8: added reconcile; removed refine",
			"acme/widgets#9: added reconcile; removed refine",
		]);
	});

	it("reports a failing issue, carries on, and exits 1", () => {
		execFileSync.mockImplementation((_cmd, args) => {
			if ((args as string[])[2] === "8") {
				throw Object.assign(new Error("fail"), {
					stderr: "could not add label: 'nope' not found",
				});
			}
			return "";
		});

		expect(() => labelIssue(["7", "8", "9"], { add: ["nope"] })).toThrow(
			"process.exit",
		);
		expect(execFileSync).toHaveBeenCalledTimes(3);
		expect(logged).toEqual([
			"acme/widgets#7: added nope",
			"acme/widgets#9: added nope",
		]);
		expect(errors).toEqual([
			"acme/widgets#8: failed: could not add label: 'nope' not found",
			"1 of 3 issue(s) failed",
		]);
		expect(process.exit).toHaveBeenCalledWith(1);
	});

	it("rejects an invalid number before changing any issue", () => {
		expect(() => labelIssue(["7", "x"], { add: ["bug"] })).toThrow(
			"process.exit",
		);
		expect(execFileSync).not.toHaveBeenCalled();
	});
});
