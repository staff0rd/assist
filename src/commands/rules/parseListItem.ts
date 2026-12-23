export function parseListItem(line: string) {
	const match = /^(\s*)([-*+]|\d+[.)])\s+/.exec(line);
	if (!match) return undefined;
	const [prefix, indent, marker] = match;
	return { prefix, indent, marker, numbered: /\d/.test(marker) };
}
