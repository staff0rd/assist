import { htmlTokens } from "./htmlTokens";

export type Tag = { start: number; end: number; name: string; close: boolean };

export function scanTags(value: string): Tag[] {
	return htmlTokens(value)
		.filter(({ kind }) => kind === "open" || kind === "close")
		.map(({ kind, name, text, start }) => ({
			start,
			end: start + text.length,
			name,
			close: kind === "close",
		}));
}
