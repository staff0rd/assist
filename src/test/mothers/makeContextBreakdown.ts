import type { ContextBreakdown } from "../../shared/ContextBreakdown";

export function makeContextBreakdown(
	overrides: Partial<ContextBreakdown> = {},
): ContextBreakdown {
	return {
		totalTokens: 186_551,
		windowTokens: 1_000_000,
		percentage: 18.7,
		model: "claude-opus-5-6",
		compactsAt: 967_000,
		categories: [
			{ id: "messages", name: "Messages", tokens: 152_310 },
			{ id: "skills", name: "Skills", tokens: 8737 },
		],
		deferredTokens: 71_620,
		...overrides,
	};
}
