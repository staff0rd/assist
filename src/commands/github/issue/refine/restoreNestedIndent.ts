const leadingSpace = (line: string) => /^[ \t]*/.exec(line)?.[0] ?? "";

export function restoreNestedIndent(text: string, reference?: string): string {
	if (!reference) return text;
	const indents = new Map<string, string>();
	for (const line of reference.split("\n").slice(1)) {
		const key = line.trim();
		if (!indents.has(key)) indents.set(key, leadingSpace(line));
	}
	const [first, ...rest] = text.split("\n");
	const restored = rest.map((line) =>
		leadingSpace(line) === ""
			? `${indents.get(line.trim()) ?? ""}${line}`
			: line,
	);
	return [first, ...restored].join("\n");
}
