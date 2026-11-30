import type { BodyLine } from "./bodyLines";
import type { CriterionItem } from "./CriterionItem";

export function renumberCriterion(
	item: CriterionItem,
	number: number,
	eol: string,
): BodyLine[] {
	const { marker } = item;
	if (!marker.number || marker.number === String(number)) return item.lines;
	const [first, ...rest] = item.lines;
	const after = first.text.slice(
		marker.indent.length + marker.number.length + (marker.delim?.length ?? 0),
	);
	return [
		{
			text: `${marker.indent}${number}${marker.delim}${after}`,
			eol: first.eol || eol,
		},
		...rest,
	];
}
