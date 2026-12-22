import type { AdvicePayload } from "../../../../../advise/AdvicePayload";

export type PayloadSectionRow = {
	anchor: string;
	title: string;
	source: "shipped" | "rules" | "shared";
	chars: number;
	share: number;
};

export const payloadSectionAnchor = (index: number) =>
	`payload-section-${index}`;

export function payloadSectionRows({
	sections,
}: AdvicePayload): PayloadSectionRow[] {
	const largest = Math.max(1, ...sections.map(({ chars }) => chars));
	return sections
		.map(({ title, source, chars }, index) => ({
			anchor: payloadSectionAnchor(index),
			title,
			source,
			chars,
			share: chars / largest,
		}))
		.sort((a, b) => b.chars - a.chars);
}
