import type { BodyLine } from "./bodyLines";
import type { CriterionItem } from "./CriterionItem";

export function startCriterionItem(
	line: BodyLine,
	m: RegExpExecArray,
): CriterionItem {
	return {
		lines: [line],
		gap: [],
		marker: {
			indent: m[1],
			number: m[2],
			delim: m[3],
			bullet: m[4],
			checkbox: m[5],
		},
		text: m[6] ?? "",
	};
}
