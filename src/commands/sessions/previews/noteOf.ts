export function noteOf(value: string | true | undefined): string | undefined {
	return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
