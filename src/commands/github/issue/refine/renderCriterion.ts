import type { BodyLine } from "./bodyLines";

export function renderCriterion(
	text: string,
	indent: string,
	number: number,
	eol: string,
): BodyLine[] {
	const lead = `${indent}${number}. `;
	const continuation = " ".repeat(lead.length);
	return text.split("\n").map((part, i) => ({
		text: i === 0 ? `${lead}${part.trim()}` : `${continuation}${part.trim()}`,
		eol,
	}));
}
