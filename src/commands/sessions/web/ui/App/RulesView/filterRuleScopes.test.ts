import { describe, expect, it } from "vitest";
import type { RuleScope } from "../../../../../rules/types";
import { filterRuleScopes } from "./filterRuleScopes";

const scopes: RuleScope[] = [
	{
		id: "user-db",
		kind: "user-db",
		name: "User (db)",
		depth: 0,
		rules: [
			{ code: "R1", text: "Commit before testing" },
			{ code: "R2", text: "Keep it short" },
		],
	},
	{ id: "repo-db", kind: "repo-db", name: "Repo (db)", depth: 0, rules: [] },
	{
		id: "claude-md:",
		kind: "claude-md",
		name: "CLAUDE.md",
		depth: 0,
		rules: [{ code: "R3", title: "Docs", text: "Ask before editing docs" }],
	},
];

describe("filterRuleScopes", () => {
	it("keeps every rule for a blank query and drops empty scopes", () => {
		const result = filterRuleScopes(scopes, "");
		expect(result.map((entry) => entry.scope)).toEqual([scopes[0], scopes[2]]);
		expect(result.map((entry) => entry.total)).toEqual([2, 1]);
	});

	it("drops scopes without a match and keeps only matching rules", () => {
		const result = filterRuleScopes(scopes, "commit");
		expect(result).toHaveLength(1);
		expect(result[0].scope.id).toBe("user-db");
		expect(result[0].scope.rules).toEqual([scopes[0].rules[0]]);
		expect(result[0].total).toBe(2);
	});

	it("searches across every scope", () => {
		const result = filterRuleScopes(scopes, "before");
		expect(result.map((entry) => entry.scope.id)).toEqual([
			"user-db",
			"claude-md:",
		]);
	});
});
