import type { RuleScope } from "../../../../../rules/types";
import { ruleMatches } from "./ruleMatches";
import { rulePattern } from "./rulePattern";

export type FilteredScope = { scope: RuleScope; total: number };

export function filterRuleScopes(
	scopes: RuleScope[],
	query: string,
): FilteredScope[] {
	const filtering = !!rulePattern(query);
	return scopes.flatMap((scope) => {
		const rules = scope.rules.filter((rule) => ruleMatches(rule, query));
		const unreadable = !filtering && !!scope.error;
		return rules.length > 0 || unreadable
			? [{ scope: { ...scope, rules }, total: scope.rules.length }]
			: [];
	});
}
