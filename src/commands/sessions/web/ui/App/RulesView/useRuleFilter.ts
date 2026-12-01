import { useState } from "react";
import type { RuleScope } from "../../../../../rules/types";
import { filterRuleScopes } from "./filterRuleScopes";

export function useRuleFilter(scopes: RuleScope[]) {
	const [filter, setFilter] = useState("");
	return {
		filter,
		setFilter,
		entries: filterRuleScopes(scopes, filter),
		filtering: filter.trim() !== "",
	};
}
