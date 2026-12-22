import { accessibleName } from "./accessibleName";
import { childNodesOf } from "./childNodesOf";
import { collapseText } from "./collapseText";
import { contentText, SKIPPED_TAGS } from "./contentText";
import type { RefMap } from "./createRefMap";
import { elementRole } from "./elementRole";
import { isHiddenElement } from "./isHiddenElement";

type Search = { refs: RefMap; needle: string };

export type Match = { element: Element; text?: string; listed: boolean };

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
export function findIn(search: Search, element: Element): Match[] {
	if (SKIPPED_TAGS.has(element.tagName) || isHiddenElement(element)) return [];
	const role = elementRole(element);
	const listed = !!role && attributesMatch(search, element, role);
	if (element.localName === "iframe") return [{ element, listed }];
	const inner = childNodesOf(element)
		.filter((node): node is Element => node.nodeType === 1)
		.flatMap((child) => findIn(search, child));
	if (listed) return [{ element, listed }, ...inner];
	if (!role || inner.some((match) => match.listed)) return inner;
	const text = collapseText(contentText(element), Infinity);
	return includes(text, search.needle)
		? [{ element, text, listed: true }, ...inner]
		: inner;
}
