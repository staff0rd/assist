import type { RuleEntry } from "../../../../../rules/types";

export function ruleFoldId(
	scopeId: string,
	{ code, title, text }: RuleEntry,
): string {
	return JSON.stringify([scopeId, code, title, text]);
}
