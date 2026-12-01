const BACKTICK_RUN = /`+/g;

export function mapOutsideCodeSpans(
	text: string,
	map: (prose: string) => string,
): string {
	const runs = [...text.matchAll(BACKTICK_RUN)];
	let out = "";
	let cursor = 0;
	for (let i = 0; i < runs.length; i++) {
		const open = runs[i];
		const closeIndex = runs.findIndex(
			(run, j) => j > i && run[0].length === open[0].length,
		);
		if (closeIndex === -1) continue;
		const close = runs[closeIndex];
		out += map(text.slice(cursor, open.index));
		cursor = close.index + close[0].length;
		out += text.slice(open.index, cursor);
		i = closeIndex;
	}
	return out + map(text.slice(cursor));
}
