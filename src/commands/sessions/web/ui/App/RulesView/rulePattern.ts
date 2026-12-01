const wildcards: Record<string, string> = { "*": ".*?", "?": "." };

export function rulePattern(query: string): RegExp | undefined {
	const body = [...query.trim()]
		.map(
			(c) => wildcards[c] ?? c.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`),
		)
		.join("");
	if (body.replaceAll(".*?", "") === "") return undefined;
	return new RegExp(body, "gi");
}
