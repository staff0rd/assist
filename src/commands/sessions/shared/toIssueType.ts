export function toIssueType(value: unknown): string | null | undefined {
	if (value === null || typeof value === "string") return value;
	return undefined;
}
