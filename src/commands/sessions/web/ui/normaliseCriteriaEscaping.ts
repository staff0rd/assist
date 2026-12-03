import { acceptanceSectionSlice } from "./acceptanceSectionSlice";
import { escapeCriterionText } from "./escapeCriterionText";
import { ORDERED_ITEM } from "./orderedItems";
import { splitAcceptanceCriteria } from "./splitAcceptanceCriteria";
import { unescapeCriterionText } from "./unescapeCriterionText";

function normaliseLine(line: string): string {
	const match = ORDERED_ITEM.exec(line);
	if (!match?.[2]) return line;
	const text = escapeCriterionText(unescapeCriterionText(match[2]));
	return line.slice(0, line.length - match[2].length) + text;
}

export function normaliseCriteriaEscaping(body: string): string {
	if (!splitAcceptanceCriteria(body)) return body;
	const slice = acceptanceSectionSlice(body);
	if (!slice) return body;
	return [
		...slice.before,
		...slice.lines.map(normaliseLine),
		...slice.after,
	].join("\n");
}
