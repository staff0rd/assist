import type { RuleChange, RuleEntry } from "./types";

export type RuleEdit = { title?: string; text?: string };

export function toChange(
	scopeId: string,
	rule: RuleEntry,
	edit: RuleEdit | undefined,
): RuleChange {
	if (!edit) return { kind: "delete", scopeId, rule };
	return {
		kind: "edit",
		scopeId,
		rule,
		to: scopeId,
		title: edit.title?.trim() ?? rule.title,
		text: edit.text?.trim() ?? rule.text,
	};
}
