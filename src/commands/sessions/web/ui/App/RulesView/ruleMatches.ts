import type { RuleEntry } from "../../../../../rules/types";

export function ruleMatches(rule: RuleEntry, query: string): boolean {
	const needle = query.trim().toLowerCase();
	if (!needle) return true;
	return [rule.code, rule.title, rule.text].some((field) =>
		field?.toLowerCase().includes(needle),
	);
}
