import type { AcceptanceCriterion } from "../../../../splitAcceptanceCriteria";

const LEVEL_INDENT = "   ";

export function foldCriterionRows(rows: AcceptanceCriterion[]): string[] {
	const folded: string[] = [];
	let parent: string[] | null = null;
	let numbers: number[] = [];
	for (const { text, depth } of rows) {
		const trimmed = text.trim();
		if (depth === 0) {
			parent = trimmed ? [trimmed] : null;
			if (parent) folded.push("");
			numbers = [];
		} else if (parent && trimmed) {
			numbers = numbers.slice(0, depth);
			numbers[depth - 1] = (numbers[depth - 1] ?? 0) + 1;
			parent.push(
				`${LEVEL_INDENT.repeat(depth - 1)}${numbers[depth - 1]}. ${trimmed}`,
			);
		}
		if (parent) folded[folded.length - 1] = parent.join("\n");
	}
	return folded;
}
