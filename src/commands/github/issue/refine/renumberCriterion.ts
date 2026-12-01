import type { BodyLine } from "./bodyLines";
import type { CriterionItem } from "./CriterionItem";
import { renderCriterion } from "./renderCriterion";

export function renumberCriterion(
	item: CriterionItem,
	number: number,
	eol: string,
): BodyLine[] {
	const { marker } = item;
	if (marker.delim !== "." || marker.checkbox)
		return renderCriterion(item.text, marker.indent, number, eol);
	if (marker.number === String(number)) return item.lines;
	const [first, ...rest] = item.lines;
	const after = first.text.slice(
		marker.indent.length + (marker.number?.length ?? 0) + marker.delim.length,
	);
	return [
		{
			text: `${marker.indent}${number}${marker.delim}${after}`,
			eol: first.eol || eol,
		},
		...rest,
	];
}
