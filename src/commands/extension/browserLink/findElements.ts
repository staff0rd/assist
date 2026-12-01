import { accessibleName } from "./accessibleName";
import { childNodesOf } from "./childNodesOf";
import { collapseText } from "./collapseText";
import { contentText, SKIPPED_TAGS } from "./contentText";
import type { RefMap } from "./createRefMap";
import { elementLine } from "./elementLine";
import { elementRole } from "./elementRole";
import { isHiddenElement } from "./isHiddenElement";

export const MAX_FIND_MATCHES = 50;

const MAX_TEXT_LENGTH = 100;

type Search = { refs: RefMap; needle: string };

type Match = { element: Element; text?: string };

const includes = (value: string | null | undefined, needle: string) =>
	!!value && value.toLowerCase().includes(needle);

function attributesMatch(search: Search, element: Element, role: string) {
	return [
		role,
		accessibleName(element, role),
		element.getAttribute("placeholder"),
		element.getAttribute("aria-label"),
	].some((value) => includes(value, search.needle));
}

// why: a text match on every ancestor would bury the element, so text alone only matches the innermost element whose text contains the query
function findIn(search: Search, element: Element): Match[] {
	if (SKIPPED_TAGS.has(element.tagName) || isHiddenElement(element)) return [];
	const inner = childNodesOf(element)
		.filter((node): node is Element => node.nodeType === 1)
		.flatMap((child) => findIn(search, child));
	const role = elementRole(element);
	if (!role) return inner;
	if (attributesMatch(search, element, role)) return [{ element }, ...inner];
	if (inner.length > 0) return inner;
	const text = collapseText(contentText(element), Infinity);
	return includes(text, search.needle) ? [{ element, text }] : [];
}

export function findElements(
	root: Element,
	refs: RefMap,
	query: string,
): string {
	const needle = query.trim().toLowerCase();
	if (!needle) return "no elements match an empty query";
	const matches = findIn({ refs, needle }, root);
	if (matches.length === 0) return `no elements match ${JSON.stringify(query)}`;
	const lines = matches.slice(0, MAX_FIND_MATCHES).map(({ element, text }) => {
		const line = elementLine(refs, element, elementRole(element) ?? "");
		return text
			? `${line} text=${JSON.stringify(collapseText(text, MAX_TEXT_LENGTH))}`
			: line;
	});
	if (matches.length > MAX_FIND_MATCHES)
		lines.push(`… ${matches.length - MAX_FIND_MATCHES} more; narrow the query`);
	return lines.join("\n");
}
