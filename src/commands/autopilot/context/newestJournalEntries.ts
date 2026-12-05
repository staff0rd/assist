export function newestJournalEntries(text: string, count: number): string {
	const lines = text.split("\n");
	const starts = lines.flatMap((line, index) =>
		line.startsWith("## ") ? [index] : [],
	);
	if (starts.length === 0) return "";
	return lines.slice(starts[0], starts[count]).join("\n").trimEnd();
}
