import type { RuleScope } from "../../../../../rules/types";
import { ruleFoldId } from "./ruleFoldId";

export function hasOpenRule(
	scopes: RuleScope[],
	closed: ReadonlySet<string>,
): boolean {
	return scopes.some(
		({ id, rules }) =>
			!closed.has(id) &&
			rules.some((rule) => !closed.has(ruleFoldId(id, rule))),
	);
}
