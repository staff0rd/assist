import type { RuleScope } from "../../../../../rules/types";
import type { FilteredScope } from "./filterRuleScopes";

export function selectFilteredScope(
	entries: FilteredScope[],
	selectedId: string | undefined,
): RuleScope | undefined {
	return (entries.find((entry) => entry.scope.id === selectedId) ?? entries[0])
		?.scope;
}
