import { type BodyLine, bodyLines } from "./bodyLines";
import { joinBodyLines } from "./joinBodyLines";
import { parseCriteriaList } from "./parseCriteriaList";
import { renderCriteriaList } from "./renderCriteriaList";

const HEADING =
	/^ {0,3}#{1,6}[ \t]+acceptance criteria[ \t]*:?[ \t]*#*[ \t]*$/i;
const ANY_HEADING = /^ {0,3}#{1,6}[ \t]/;

const blank = (eol: string): BodyLine => ({ text: "", eol });

function appendSection(body: string, criteria: string[], eol: string) {
	const list = joinBodyLines(renderCriteriaList([], criteria, eol));
	const lead = body === "" ? "" : body.endsWith("\n") ? eol : `${eol}${eol}`;
	return `${body}${lead}## Acceptance criteria${eol}${eol}${list}`;
}

function insertList(section: BodyLine[], list: BodyLine[], eol: string) {
	let last = section.length;
	while (last > 0 && section[last - 1].text.trim() === "") last -= 1;
	const before = section.slice(0, last);
	if (before.length > 0 && before[before.length - 1].eol === "")
		before[before.length - 1] = { ...before[before.length - 1], eol };
	const after = section.slice(last);
	return [...before, blank(eol), { ...list[0] }, ...list.slice(1), ...after];
}

export function spliceCriteria(
	body: string,
	criteria: string[],
	eol: string,
): string {
	const lines = bodyLines(body);
	const heading = lines.findIndex((line) => HEADING.test(line.text));
	if (heading === -1) return appendSection(body, criteria, eol);
	let end = heading + 1;
	while (end < lines.length && !ANY_HEADING.test(lines[end].text)) end += 1;
	const section = lines.slice(heading + 1, end);
	const list = parseCriteriaList(section);
	const spliced = list
		? [
				...section.slice(0, list.start),
				...renderCriteriaList(list.items, criteria, eol),
				...section.slice(list.end),
			]
		: insertList(section, renderCriteriaList([], criteria, eol), eol);
	return joinBodyLines([
		...lines.slice(0, heading + 1),
		...spliced,
		...lines.slice(end),
	]);
}
