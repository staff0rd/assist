import { describe, expect, it } from "vitest";
import type { RuleScope } from "../../../../../rules/types";
import { ruleFilterHint } from "./ruleFilterHint";

const scope = (id: string, count: number): RuleScope => ({
	id,
	kind: "user-db",
	name: id,
	depth: 0,
	rules: Array.from({ length: count }, (_, i) => ({ text: `rule ${i}` })),
});

describe("ruleFilterHint", () => {
	it("totals matches across scopes", () => {
		expect(
			ruleFilterHint([
				{ scope: scope("a", 2), total: 4 },
				{ scope: scope("b", 1), total: 1 },
			]),
		).toBe("3 rules in 2 scopes");
	});

	it("uses the singular for one rule in one scope", () => {
		expect(ruleFilterHint([{ scope: scope("a", 1), total: 3 }])).toBe(
			"1 rule in 1 scope",
		);
	});

	it("says no rules match when nothing is left", () => {
		expect(ruleFilterHint([])).toBe("No rules match");
	});
});
