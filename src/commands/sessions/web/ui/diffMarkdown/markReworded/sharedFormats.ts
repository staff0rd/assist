import { formatKey } from "./inlineTokens";

/** How many of the outer formats two paths have in common. */
export function sharedFormats(a: HTMLElement[], b: HTMLElement[]): number {
	let shared = 0;
	while (
		shared < a.length &&
		shared < b.length &&
		formatKey(a[shared]) === formatKey(b[shared])
	)
		shared += 1;
	return shared;
}
