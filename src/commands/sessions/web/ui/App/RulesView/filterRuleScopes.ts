import type { RuleScope } from "../../../../../rules/types";
import { ruleMatches } from "./ruleMatches";
import { rulePattern } from "./rulePattern";

export type FilteredScope = { scope: RuleScope; total: number };

export function filterRuleScopes(
	scopes: RuleScope[],
	query: string,
): FilteredScope[] {
	if (!rulePattern(query))
		return scopes.map((scope) => ({ scope, total: scope.rules.length }));
	return scopes.flatMap((scope) => {
		const rules = scope.rules.filter((rule) => ruleMatches(rule, query));
		return rules.length === 0
			? []
			: [{ scope: { ...scope, rules }, total: scope.rules.length }];
	});
}
