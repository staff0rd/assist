import type { FilteredScope } from "./filterRuleScopes";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function ruleFilterHint(entries: FilteredScope[]): string {
	const matches = entries.reduce((n, entry) => n + entry.scope.rules.length, 0);
	if (matches === 0) return "No rules match";
	return `${plural(matches, "rule")} in ${plural(entries.length, "scope")}`;
}
