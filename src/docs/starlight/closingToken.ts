import type { htmlTokens } from "./htmlTokens";

/** Where the element that starts at a token ends, or -1 when it never does. */
export function closingToken(
	tokens: ReturnType<typeof htmlTokens>,
	start: number,
): number {
	const { kind, name } = tokens[start];
	if (kind === "single") return start;
	let depth = 0;
	for (let i = start; i < tokens.length; i++) {
		if (tokens[i].name !== name) continue;
		if (tokens[i].kind === "open") depth += 1;
		if (tokens[i].kind === "close") depth -= 1;
		if (depth <= 0) return depth === 0 ? i : -1;
	}
	return -1;
}
