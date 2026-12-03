import { depthsFromIndents, indentWidth } from "./depthsFromIndents";
import type { AcceptanceCriterion } from "./splitAcceptanceCriteria";
import { unescapeCriterionText } from "./unescapeCriterionText";

export const ORDERED_ITEM = /^([ \t]*)\d+[.)](?:[ \t]+(.*))?$/;

export function orderedItems(lines: string[]): AcceptanceCriterion[] | null {
	const parsed: { width: number; text: string }[] = [];
	for (const line of lines) {
		if (line.trim() === "") continue;
		const match = ORDERED_ITEM.exec(line);
		if (!match) return null;
		parsed.push({
			width: indentWidth(match[1]),
			text: unescapeCriterionText(match[2] ?? ""),
		});
	}
	const depths = depthsFromIndents(parsed.map((item) => item.width));
	return parsed.map((item, i) => ({ text: item.text, depth: depths[i] }));
}
