import type { RuleEntry } from "../../../../../rules/types";
import { rulePattern } from "./rulePattern";

export function ruleMatches(rule: RuleEntry, query: string): boolean {
	const pattern = rulePattern(query);
	if (!pattern) return true;
	return [rule.code, rule.title, rule.text].some((field) => {
		pattern.lastIndex = 0;
		return field !== undefined && pattern.test(field);
	});
}
