export function isFullOrigin(origin: string): boolean {
	return /^[^/\s:]+\.[^/\s:]+(\/[^/\s]+){2,}$/.test(origin);
}
