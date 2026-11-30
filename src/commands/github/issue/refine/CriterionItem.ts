import type { BodyLine } from "./bodyLines";

export type CriterionMarker = {
	indent: string;
	number?: string;
	delim?: string;
	bullet?: string;
	checkbox?: string;
};

export type CriterionItem = {
	lines: BodyLine[];
	gap: BodyLine[];
	marker: CriterionMarker;
	text: string;
};
