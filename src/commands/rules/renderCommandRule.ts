import { parseListItem } from "./parseListItem";

export function renderCommandRule(line: string, rule: string) {
	const item = parseListItem(line);
	if (item && !item.numbered)
		return {
			indent: item.indent,
			written: `${item.marker} ${rule}`,
			asListItem: true,
		};
	// why: a numbered sibling would mean renumbering lines the preview never showed
	const indent = item
		? " ".repeat(item.prefix.length)
		: line.slice(0, Math.max(0, line.search(/\S/)));
	return { indent, written: rule, asListItem: false };
}
