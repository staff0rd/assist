import type { DocsPage } from "./docsPageSchema";
import { proseLines } from "./proseLines";

type CalloutPage = Pick<DocsPage, "source" | "body">;
type OpenBox = { colons: number; line: number };
type CalloutProblems = { unclosed: string[]; trailingText: string[] };

/* The docs renderer ends the outermost box a closing line is long enough for,
 * taking every box inside it too, so only the innermost match is closed on purpose. */
function closeBoxes(open: OpenBox[], colons: number): OpenBox[] {
	const outermost = open.findIndex((box) => box.colons <= colons);
	if (outermost === -1) return [];
	const ended = open.splice(outermost);
	const closed = ended.filter((box) => box.colons <= colons).at(-1);
	return ended.filter((box) => box !== closed);
}

function pageProblems({ source, body }: CalloutPage): CalloutProblems {
	const open: OpenBox[] = [];
	const unclosed: OpenBox[] = [];
	const trailingText: string[] = [];
	for (const { text, line } of proseLines(body ?? "")) {
		const match = /^(:{3,})(.*)$/.exec(text);
		if (!match) continue;
		const colons = match[1].length;
		const rest = match[2].trimEnd();
		if (/^[a-z]/i.test(rest)) {
			open.push({ colons, line });
			continue;
		}
		if (rest) trailingText.push(`${source}:${line} ${text.trimEnd()}`);
		unclosed.push(...closeBoxes(open, colons));
	}
	return {
		unclosed: [...unclosed, ...open].map((box) => `${source}:${box.line}`),
		trailingText,
	};
}

export function findCalloutProblems(pages: CalloutPage[]): CalloutProblems {
	const problems = pages.map(pageProblems);
	return {
		unclosed: problems.flatMap((page) => page.unclosed),
		trailingText: problems.flatMap((page) => page.trailingText),
	};
}
