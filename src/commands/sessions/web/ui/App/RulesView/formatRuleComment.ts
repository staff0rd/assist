import type { RuleEntry, RuleScope } from "../../../../../rules/types";
import { formatBlockquoteComment } from "../formatBlockquoteComment";

export type RuleComment = {
	rule: RuleEntry;
	scope: RuleScope;
	quote: string;
	note: string;
};

function ruleHeading({ rule, scope }: RuleComment): string {
	if (scope.kind === "claude-md")
		return `Rule ${rule.code ?? rule.title ?? ""} in \`${scope.name}\``;
	if (scope.kind === "shared")
		return `Shared rule "${rule.title}" in user (db), which applies to ${(rule.repos ?? []).join(", ")}. Change it with \`assist rules shared\`.`;
	const where = scope.label ? `${scope.name}: ${scope.label}` : scope.name;
	return `Rule "${rule.title ?? rule.text}" in advice.rules, ${where}`;
}

export function formatRuleComment(comment: RuleComment): string {
	const { quote, note } = comment;
	return `${ruleHeading(comment)}\n\n${formatBlockquoteComment(quote, note)}`;
}
