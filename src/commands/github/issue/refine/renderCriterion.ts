import type { BodyLine } from "./bodyLines";
import type { CriterionMarker } from "./CriterionItem";

export function renderCriterion(
	text: string,
	marker: CriterionMarker,
	number: number,
	eol: string,
): BodyLine[] {
	const lead = head(marker, number);
	const continuation = " ".repeat(lead.length - (marker.checkbox ? 4 : 0));
	return text.split("\n").map((part, i) => ({
		text: i === 0 ? `${lead}${part.trim()}` : `${continuation}${part.trim()}`,
		eol,
	}));
}

function head(marker: CriterionMarker, number: number): string {
	const symbol = marker.number
		? `${number}${marker.delim}`
		: (marker.bullet ?? "-");
	const box = marker.checkbox ? ` ${marker.checkbox}` : "";
	return `${marker.indent}${symbol}${box} `;
}
