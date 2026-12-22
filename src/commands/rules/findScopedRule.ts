import type { RuleEntry, RuleScope } from "./types";

type FoundRule = { ok: true; rule: RuleEntry } | { ok: false; error: string };

export function findScopedRule(
	scopes: RuleScope[],
	scopeId: string,
	name: string,
): FoundRule {
	const fail = (error: string): FoundRule => ({ ok: false, error });
	const scope = scopes.find(({ id }) => id === scopeId);
	if (!scope)
		return fail(
			`Unknown scope ${scopeId}; expected one of ${scopes.map(({ id }) => id).join(", ")}`,
		);
	if (scope.error)
		return fail(`Could not read the rules in ${scopeId}: ${scope.error}`);

	const wanted = name.trim();
	const matches = scope.rules.filter(
		(rule) => rule.code === wanted || rule.title === wanted,
	);
	if (matches.length === 0)
		return fail(`No rule in ${scopeId} has the title or code "${wanted}"`);
	if (matches.length > 1)
		return fail(
			[
				`"${wanted}" matches ${matches.length} rules in ${scopeId}:`,
				...matches.map(
					({ code, text }) => `  ${code ? `${code}: ` : ""}${text}`,
				),
			].join("\n"),
		);
	return { ok: true, rule: matches[0] };
}
