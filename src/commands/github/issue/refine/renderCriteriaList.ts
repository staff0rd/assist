import type { BodyLine } from "./bodyLines";
import type { CriterionItem } from "./CriterionItem";
import { renumberCriterion } from "./renumberCriterion";
import { renderCriterion } from "./renderCriterion";
import { matchCriterionItem } from "./matchCriterionItem";
import { gapAfter } from "./gapAfter";

export function renderCriteriaList(
	items: CriterionItem[],
	criteria: string[],
	eol: string,
): BodyLine[] {
	const indent = items[0]?.marker.indent ?? "";
	const used = new Set<number>();
	const out: BodyLine[] = [];
	criteria.forEach((text, i) => {
		const number = i + 1;
		const found = matchCriterionItem(items, used, text, i);
		if (found !== -1) used.add(found);
		const chunk =
			found === -1
				? renderCriterion(
						text,
						indent,
						number,
						eol,
						used.has(i) ? undefined : items[i]?.text,
					)
				: renumberCriterion(items[found], number, eol);
		out.push(...chunk);
		if (i < criteria.length - 1) out.push(...gapAfter(items, i));
	});
	const finalEol = items[items.length - 1]?.lines.at(-1)?.eol ?? eol;
	return out.map((line, i) =>
		i === out.length - 1
			? { ...line, eol: finalEol }
			: { ...line, eol: line.eol || eol },
	);
}
