import type { BodyLine } from "./bodyLines";
import type { CriterionItem, CriterionMarker } from "./CriterionItem";
import { renumberCriterion } from "./renumberCriterion";
import { renderCriterion } from "./renderCriterion";
import { matchCriterionItem } from "./matchCriterionItem";
import { gapAfter } from "./gapAfter";

const DEFAULT_MARKER: CriterionMarker = { indent: "", number: "1", delim: "." };

export function renderCriteriaList(
	items: CriterionItem[],
	criteria: string[],
	eol: string,
): BodyLine[] {
	const ordered = items.filter((item) => item.marker.number);
	const allOnes =
		ordered.length > 1 && ordered.every((item) => item.marker.number === "1");
	const used = new Set<number>();
	const out: BodyLine[] = [];
	criteria.forEach((text, i) => {
		const number = allOnes ? 1 : i + 1;
		const found = matchCriterionItem(items, used, text, i);
		if (found !== -1) used.add(found);
		const template = (items[i] ?? items[0])?.marker ?? DEFAULT_MARKER;
		const chunk =
			found === -1
				? renderCriterion(text, template, number, eol)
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
