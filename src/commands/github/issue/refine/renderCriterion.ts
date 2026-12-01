import type { BodyLine } from "./bodyLines";
import { restoreNestedIndent } from "./restoreNestedIndent";

export function renderCriterion(
	text: string,
	indent: string,
	number: number,
	eol: string,
	reference?: string,
): BodyLine[] {
	const lead = `${indent}${number}. `;
	const continuation = " ".repeat(lead.length);
	const [first, ...rest] = restoreNestedIndent(text, reference).split("\n");
	return [
		{ text: `${lead}${first.trim()}`, eol },
		...rest.map((part) => ({ text: `${continuation}${part.trimEnd()}`, eol })),
	];
}
