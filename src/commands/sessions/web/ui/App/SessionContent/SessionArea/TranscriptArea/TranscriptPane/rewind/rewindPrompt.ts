export function rewindPrompt(later: number): string {
	if (later === 0) return "Delete this message? Claude won't see it again.";
	const rows = later === 1 ? "1 row" : `${later} rows`;
	return `Delete this message and the ${rows} after it? Claude won't see them again.`;
}
