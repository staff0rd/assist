import type { BodyLine } from "./bodyLines";
import type { CriterionItem } from "./CriterionItem";
import { startCriterionItem } from "./startCriterionItem";
import { contentColumn, continuationText } from "./continuationText";

type CriteriaList = { start: number; end: number; items: CriterionItem[] };

const ITEM =
	/^([ \t]*)(?:(\d+)([.)])|([-*+]))(?:[ \t]+(\[[ xX]\]))?(?:[ \t]+(.*))?$/;

const HEADING = /^ {0,3}#{1,6}(?:[ \t]|$)/;

const isBlank = (line: BodyLine) => line.text.trim() === "";
const indentOf = (text: string) => /^[ \t]*/.exec(text)?.[0].length ?? 0;

export function parseCriteriaList(section: BodyLine[]): CriteriaList | null {
	const start = section.findIndex((line) => ITEM.test(line.text));
	if (start === -1) return null;
	const base = indentOf(section[start].text);
	const items: CriterionItem[] = [];
	let pending: BodyLine[] = [];
	let end = start;
	let column = 0;
	for (let i = start; i < section.length; i += 1) {
		const line = section[i];
		if (isBlank(line)) {
			pending.push(line);
			continue;
		}
		const m = ITEM.exec(line.text);
		const indent = indentOf(line.text);
		if (m && indent === base) {
			const previous = items[items.length - 1];
			if (previous) previous.gap = pending;
			items.push(startCriterionItem(line, m));
			column = contentColumn(line.text, m);
		} else if (
			indent > base ||
			(!m && pending.length === 0 && !HEADING.test(line.text))
		) {
			const current = items[items.length - 1];
			current.lines.push(...pending, line);
			current.text += `\n${continuationText(line.text, column)}`;
		} else break;
		pending = [];
		end = i + 1;
	}
	return { start, end, items };
}
