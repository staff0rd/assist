import type { AdvicePayload } from "../../../../../advise/AdvicePayload";

export type PayloadBudget = {
	chars: number;
	limit: number;
	shipped: number;
	rules: number;
	over: number;
	lastPreviewed: string | undefined;
};

export function payloadBudget({
	chars,
	limit,
	previewChars,
	sections,
}: AdvicePayload): PayloadBudget {
	const rules = sections
		.filter(({ source }) => source === "rules")
		.reduce((sum, section) => sum + section.chars, 0);
	const previewed = sections.filter(({ start }) => start < previewChars);
	return {
		chars,
		limit,
		shipped: chars - rules,
		rules,
		over: Math.max(0, chars - limit),
		lastPreviewed: previewed.at(-1)?.title,
	};
}
