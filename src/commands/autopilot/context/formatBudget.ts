export const DEFAULT_CONTEXT_BUDGET = 30000;

const LARGEST_NAMED = 3;

export type ContextSize = { path: string; tokens: number };

export function estimateTokens(text: string): number {
	return Math.ceil(Buffer.byteLength(text, "utf8") / 4);
}

export function formatBudget(sizes: ContextSize[], budget: number): string {
	const total = sizes.reduce((sum, { tokens }) => sum + tokens, 0);
	const lines = [
		"# Context size (estimated tokens)\n",
		...sizes.map(({ path, tokens }) => `- ${path}: ${tokens}`),
		`- total: ${total} of ${budget} budget`,
	];
	if (total > budget) {
		const largest = [...sizes]
			.sort((a, b) => b.tokens - a.tokens)
			.slice(0, LARGEST_NAMED)
			.map(({ path, tokens }) => `${path} (${tokens})`);
		lines.push(
			"",
			`alert context-over-budget: ${total} tokens is over the ${budget} budget; largest: ${largest.join(", ")}`,
		);
	}
	return lines.join("\n");
}
