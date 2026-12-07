// why: iOS keeps the field focused when a button is tapped, so text the keyboard
// has not yet committed (predictive text, dictation) never reaches React state;
// blurring commits it, and the element's own value is the source of truth
export function typedReason(
	input: HTMLInputElement | null,
	fallback: string,
): string {
	if (!input) return fallback.trim();
	if (document.activeElement === input) input.blur();
	return input.value.trim();
}
