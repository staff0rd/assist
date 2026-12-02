import { readRuleScopes } from "../rules/readRuleScopes";
import type { RuleScope } from "../rules/types";
import { adviceContextFor } from "./adviceContextFor";
import { adviceHookLimits } from "./adviceHookLimits";
import type { AdvicePayload } from "./AdvicePayload";
import { adviceRuleBullet } from "./adviceRuleBullet";
import { composeAdviceSections } from "./composeAdviceSections";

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
	const { markdown, sections } = composeAdviceSections(
		adviceContextFor(cwd, { ...env, ASSIST_SESSION: "1" }),
	);
	const scopes = await readRuleScopes(cwd);
	return {
		markdown,
		chars: markdown.length,
		...adviceHookLimits,
		sections: sections.map(({ text, ...rest }) => ({
			...rest,
			start: markdown.indexOf(text),
			chars: text.length,
		})),
		scopes: scopes
			.filter((scope) => scope.kind !== "claude-md")
			.map((scope) => ({ id: scope.id, chars: scopeChars(scope) })),
	};
}
