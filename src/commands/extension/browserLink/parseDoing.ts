export const DOING_MAX_CHARS = 60;

export function parseDoing(value: unknown): string | undefined {
	if (typeof value !== "string") return undefined;
	const doing = value.trim();
	return doing && [...doing].length <= DOING_MAX_CHARS ? doing : undefined;
}
