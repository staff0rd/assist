/** Names the frontmatter or code block a line belongs to, where an inserted rule would not read as an instruction. */
export function enclosingBlock(
	lines: string[],
	index: number,
): string | undefined {
	if (lines[0]?.trimEnd() === "---") {
		const end = lines.findIndex((l, i) => i > 0 && l.trimEnd() === "---");
		if (index <= end) return "the frontmatter";
	}
	let open: string | undefined;
	for (const line of lines.slice(0, index + 1)) {
		const fence = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
		if (!fence) continue;
		if (open === undefined) open = fence[1];
		else if (fence[1].startsWith(open) && fence[2].trim() === "")
			open = undefined;
	}
	return open === undefined ? undefined : "a code block";
}
