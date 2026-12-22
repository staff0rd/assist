import { describe, expect, it } from "vitest";
import type { RuleScope } from "../../../../../rules/types";
import { scopeWhere } from "./scopeWhere";

const where = (overrides: Partial<RuleScope>) =>
	scopeWhere({
		id: "x",
		kind: "claude-md",
		name: "x",
		depth: 0,
		rules: [],
		...overrides,
	});

describe("scopeWhere", () => {
	it("says how far each kind of group reaches", () => {
		expect(where({ kind: "shared" })).toBe(
			"the repos on each rule, every node",
		);
		expect(where({ kind: "repo-db" })).toBe("this repo, every node");
		expect(where({ kind: "user-db" })).toBe("every repo, every node");
		expect(where({ kind: "user-node", label: "~/.assist.yml" })).toBe(
			"this node only · ~/.assist.yml",
		);
	});

	it("names the directory a nested CLAUDE.md covers", () => {
		expect(where({ dir: "" })).toBe("this repo");
		expect(where({ dir: "docs/" })).toBe("under docs/");
	});
});
