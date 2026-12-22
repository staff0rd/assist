import type { SharedRule } from "../../../shared/types";

export function sharedRulesOf(raw: Record<string, unknown>): SharedRule[] {
	return Array.isArray(raw.sharedRules)
		? (raw.sharedRules as SharedRule[])
		: [];
}
