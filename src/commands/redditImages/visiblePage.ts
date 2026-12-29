import { html as spec, parse, type DefaultTreeAdapterMap } from "parse5";
import { controlLabels } from "./controlLabels";
import { attr, hidden } from "./hidden";

type Node = DefaultTreeAdapterMap["node"];

/** The raw visible text of a page outside its posts. Holds whatever the page said, so it must never be kept or printed. */
export function visiblePage(html: string) {
	const controls: string[] = [];
	let title = "";
	let pool: string | undefined;
	let loginButton = false;
	function visit(node: Node): string {
		if ("value" in node) return node.value;
		if (!("childNodes" in node)) return "";
		if (!("tagName" in node)) return node.childNodes.map(visit).join(" ");
		if (hidden(node)) return "";
		if (node.tagName === "shreddit-app") pool ??= attr(node, "microapp-pool");
		if (node.tagName === "a" && attr(node, "id") === "login-button")
			loginButton = true;
		const text = node.childNodes.map(visit).join(" ");
		// why: an icon's SVG title is not the page's
		if (node.tagName === "title" && node.namespaceURI === spec.NS.HTML) {
			title = text.trim();
			return "";
		}
		controls.push(...controlLabels(node, text));
		return text;
	}
	const text = visit(parse(html));
	return { text, title, controls: controls.join(" "), pool, loginButton };
}
