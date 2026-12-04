import { listItemLabel } from "./commentLocation/listItemLabel";

const HEADINGS = "h1, h2, h3, h4, h5, h6";
const MAX_LABEL = 120;

function quoted(text: string | null): string {
	const flat = (text ?? "").replace(/\s+/g, " ").trim();
	const short =
		flat.length > MAX_LABEL ? `${flat.slice(0, MAX_LABEL - 1)}…` : flat;
	return `"${short}"`;
}

function outermost(from: Element, content: HTMLElement, selector: string) {
	let found: Element | null = null;
	for (
		let el: Element | null = from;
		el && el !== content;
		el = el.parentElement
	)
		if (el.matches(selector)) found = el;
	return found;
}

function precedingHeading(content: HTMLElement, node: Node): Element | null {
	let found: Element | null = null;
	for (const heading of content.querySelectorAll(HEADINGS))
		if (
			heading.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING
		)
			found = heading;
	return found;
}

function enclosingBlock(from: Element, content: HTMLElement): Element {
	const block = from.closest("p, pre, blockquote, table");
	return block && content.contains(block) ? block : from;
}

function target(from: Element, content: HTMLElement): string {
	const heading = from.closest(HEADINGS);
	if (heading && content.contains(heading))
		return `heading ${quoted(heading.textContent)}`;
	const item = outermost(from, content, "li");
	if (item) return `list item ${quoted(listItemLabel(item))}`;
	return `paragraph ${quoted(enclosingBlock(from, content).textContent)}`;
}

export function commentLocation(
	content: HTMLElement,
	node: Node,
): string | undefined {
	const from = node instanceof Element ? node : node.parentElement;
	if (!from || from === content || !content.contains(from)) return undefined;
	const on = target(from, content);
	if (on.startsWith("heading ")) return on;
	const heading = precedingHeading(content, from);
	return heading ? `${on} under heading ${quoted(heading.textContent)}` : on;
}
