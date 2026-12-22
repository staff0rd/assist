import { readRuleScopes } from "../rules/readRuleScopes";
import type { RuleScope } from "../rules/types";
import { adviceContextFor } from "./adviceContextFor";
import type { AdvicePayload } from "./AdvicePayload";
import { adviceRuleBullet } from "./adviceRuleBullet";
import { composeAdviceSections } from "./composeAdviceSections";
import { splitAdvice } from "./splitAdvice";

function scopeChars(scope: RuleScope): number {
	return scope.rules.reduce(
		(sum, { title = "", text }) =>
			sum + adviceRuleBullet({ title, text }).length + 1,
		0,
	);
}

export async function composeAdvicePayload(
	cwd: string,
	env: NodeJS.ProcessEnv = process.env,
): Promise<AdvicePayload> {
	const composed = composeAdviceSections(
		adviceContextFor(cwd, { ...env, ASSIST_SESSION: "1" }),
	);
	const { markdown, sections } = composed;
	const scopes = await readRuleScopes(cwd);
	return {
		markdown,
		chars: markdown.length,
		omitted: splitAdvice(composed).omitted,
		sections: sections.map(({ text, ...rest }) => ({
			...rest,
			start: markdown.indexOf(text),
			chars: text.length,
		})),
		scopes: scopes
			.filter(({ kind }) => kind !== "claude-md" && kind !== "shared")
			.map((scope) => ({ id: scope.id, chars: scopeChars(scope) })),
	};
}
