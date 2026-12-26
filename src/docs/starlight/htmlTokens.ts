type HtmlToken = {
	kind: "text" | "open" | "close" | "single";
	name: string;
	text: string;
	start: number;
};

const TAG =
	/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)(?:"[^"]*"|'[^']*'|[^'">])*>/g;

const VOID = new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"source",
	"track",
	"wbr",
]);

/** The tags, comments and text of an HTML string, in order. */
export function htmlTokens(value: string): HtmlToken[] {
	const tokens: HtmlToken[] = [];
	let offset = 0;
	const pushText = (end: number) => {
		if (end > offset)
			tokens.push({
				kind: "text",
				name: "",
				text: value.slice(offset, end),
				start: offset,
			});
	};
	for (const match of value.matchAll(TAG)) {
		const [text, slash, tag = ""] = match;
		const name = tag.toLowerCase();
		const single = !name || VOID.has(name) || text.endsWith("/>");
		pushText(match.index);
		tokens.push({
			kind: single ? "single" : slash ? "close" : "open",
			name,
			text,
			start: match.index,
		});
		offset = match.index + text.length;
	}
	pushText(value.length);
	return tokens;
}
