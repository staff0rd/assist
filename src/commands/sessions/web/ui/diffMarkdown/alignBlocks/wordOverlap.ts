/** Short words are left out because unrelated sentences share most of them. */
function tellingWords(text: string): string[] {
	const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
	const long = words.filter((word) => word.length > 3);
	return long.length > 0 ? long : words;
}

/** 0 when two texts share no words, 1 when they use the same ones. */
export function wordOverlap(a: string, b: string): number {
	const before = tellingWords(a);
	const after = tellingWords(b);
	if (before.length === 0 || after.length === 0) return 0;
	const unmatched = new Map<string, number>();
	for (const word of before)
		unmatched.set(word, (unmatched.get(word) ?? 0) + 1);
	let shared = 0;
	for (const word of after) {
		const left = unmatched.get(word) ?? 0;
		if (left === 0) continue;
		unmatched.set(word, left - 1);
		shared += 1;
	}
	return (2 * shared) / (before.length + after.length);
}

/** The overlap from which a text counts as reworded rather than replaced. */
export const REWORDED = 0.4;
