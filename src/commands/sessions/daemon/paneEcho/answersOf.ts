export function answersOf(d: Record<string, unknown>): Record<string, string> {
	const answers = d.answers;
	if (!answers || typeof answers !== "object") return {};
	return Object.fromEntries(
		Object.entries(answers).filter(
			(entry): entry is [string, string] => typeof entry[1] === "string",
		),
	);
}
