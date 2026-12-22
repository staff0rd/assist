import type { AdvicePayload } from "../../../../../advise/AdvicePayload";

export type PayloadBudget = {
	chars: number;
	loaded: number;
	omitted: number;
	shipped: number;
	rules: number;
	shared: number;
	cutSection: string | undefined;
};

export function payloadBudget({
	chars,
	omitted = 0,
	sections,
}: AdvicePayload): PayloadBudget {
	const charsFrom = (wanted: "rules" | "shared") =>
		sections
			.filter(({ source }) => source === wanted)
			.reduce((sum, section) => sum + section.chars, 0);
	const rules = charsFrom("rules");
	const shared = charsFrom("shared");
	const loaded = chars - omitted;
	return {
		chars,
		loaded,
		omitted,
		shipped: chars - rules - shared,
		rules,
		shared,
		cutSection: omitted
			? sections.find(({ start, chars: size }) => start + size > loaded)?.title
			: undefined,
	};
}
