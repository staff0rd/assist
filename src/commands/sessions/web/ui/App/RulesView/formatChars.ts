export function formatChars(chars: number): string {
	return chars < 1000 ? String(chars) : `${(chars / 1000).toFixed(1)}K`;
}
