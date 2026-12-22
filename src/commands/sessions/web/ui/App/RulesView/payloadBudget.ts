import type { AdvicePayload } from "../../../../../advise/AdvicePayload";

export type PayloadBudget = {
	chars: number;
	loaded: number;
	omitted: number;
	shipped: number;
	rules: number;
	cutSection: string | undefined;
};

export function payloadBudget({
	chars,
	omitted = 0,
	sections,
}: AdvicePayload): PayloadBudget {
	const rules = sections
		.filter(({ source }) => source === "rules")
		.reduce((sum, section) => sum + section.chars, 0);
	const loaded = chars - omitted;
	return {
		chars,
		loaded,
		omitted,
		shipped: chars - rules,
		rules,
		cutSection: omitted
			? sections.find(({ start, chars: size }) => start + size > loaded)?.title
			: undefined,
	};
}
