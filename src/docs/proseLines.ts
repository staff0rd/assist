type ProseLine = { text: string; line: number };

const listItem = /^ *(?:[-*+]|\d{1,9}[.)]) +/;

function indentOf(text: string): number {
	return text.length - text.trimStart().length;
}

function openingFence(text: string): string | undefined {
	return /^(`{3,})[^`]*$/.exec(text)?.[1] ?? /^(~{3,})/.exec(text)?.[1];
}

function closesFence(text: string, fence: string): boolean {
	const trimmed = text.trim();
	return (
		trimmed.length >= fence.length &&
		trimmed === fence[0].repeat(trimmed.length)
	);
}

export function proseLines(markdown: string): ProseLine[] {
	const lines: ProseLine[] = [];
	let fence: string | undefined;
	let listIndent = 0;
	for (const [index, raw] of markdown.split(/\r?\n/).entries()) {
		let text = raw.replaceAll("\t", "    ").replace(/^(?: {0,3}> ?)+/, "");
		if (fence) {
			if (closesFence(text, fence)) fence = undefined;
			continue;
		}
		if (!text.trim()) continue;
		listIndent = Math.min(listIndent, indentOf(text));
		if (indentOf(text) - listIndent >= 4) continue;
		const marker = listItem.exec(text)?.[0];
		if (marker) {
			listIndent = marker.length;
			text = text.slice(marker.length);
		}
		text = text.trimStart();
		fence = openingFence(text);
		if (!fence) lines.push({ text, line: index + 1 });
	}
	return lines;
}
