import { useState } from "react";
import type { RuleScope } from "../../../../../rules/types";
import { filterRuleScopes } from "./filterRuleScopes";
import { ruleFilterHint } from "./ruleFilterHint";
import { rulePattern } from "./rulePattern";

export type RuleFilter = ReturnType<typeof useRuleFilter>;

export function useRuleFilter(scopes: RuleScope[]) {
	const [filter, setFilter] = useState("");
	const entries = filterRuleScopes(scopes, filter);
	const pattern = rulePattern(filter);
	const hint = pattern ? ruleFilterHint(entries) : undefined;
	return { filter, setFilter, entries, pattern, hint };
}
