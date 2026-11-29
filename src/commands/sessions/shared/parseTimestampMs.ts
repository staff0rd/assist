export function parseTimestampMs(value: unknown): number | undefined {
	if (typeof value !== "string" || !value) return undefined;
	const ms = Date.parse(value);
	return Number.isNaN(ms) ? undefined : ms;
}
