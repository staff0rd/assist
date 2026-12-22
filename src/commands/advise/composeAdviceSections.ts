import type { AdviceContext } from "./AdviceContext";
import type { AdviceSection } from "./AdviceSection";
import { adviceHeading } from "./adviceHeading";
import { adviceRuleBullet } from "./adviceRuleBullet";
import { loadAdviceFragments } from "./loadAdviceFragments";
import type { AdviceFragment } from "./parseAdviceFragment";
import { renderAdviceBody } from "./renderAdviceBody";
import { selectAdvice } from "./selectAdvice";

export type ComposedAdvice = { markdown: string; sections: AdviceSection[] };

function section(
	title: string,
	source: AdviceSection["source"],
	scope: string,
	body: string,
): AdviceSection {
	return { title, source, scope, text: `## ${title}\n\n${body}` };
}

export function composeAdviceSections(
	context: AdviceContext,
	fragments: AdviceFragment[] = loadAdviceFragments(),
): ComposedAdvice {
	const sections = selectAdvice(fragments, context)
		.filter((decision) => decision.included)
		.map(({ fragment }) =>
			section(
				fragment.title,
				"shipped",
				fragment.name,
				renderAdviceBody(fragment, context),
			),
		);

	const extra = context.config.advice?.extra?.trim();
	if (extra)
		sections.push(section("Repo notes", "rules", "advice.extra", extra));

	const rules = context.config.advice?.rules ?? [];
	if (rules.length > 0)
		sections.push(
			section(
				"Your rules",
				"rules",
				"advice.rules",
				rules.map(adviceRuleBullet).join("\n"),
			),
		);

	for (const { title, text } of context.sharedRules)
		sections.push(section(title, "shared", "sharedRules", text));

	if (sections.length === 0) return { markdown: "", sections };
	const markdown = [adviceHeading, ...sections.map(({ text }) => text)].join(
		"\n\n",
	);
	return { markdown, sections };
}
