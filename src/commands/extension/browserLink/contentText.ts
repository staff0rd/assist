import { isHiddenElement } from "./isHiddenElement";

export const SKIPPED_TAGS = new Set([
	"SCRIPT",
	"STYLE",
	"NOSCRIPT",
	"TEMPLATE",
	"HEAD",
	"META",
	"LINK",
]);

const NO_CONTENT_TAGS = new Set(["SELECT", "TEXTAREA", "INPUT"]);

export function contentText(node: Node): string {
	if (node.nodeType === 3) return node.nodeValue ?? "";
	if (node.nodeType !== 1) return "";
	const element = node as Element;
	if (SKIPPED_TAGS.has(element.tagName) || NO_CONTENT_TAGS.has(element.tagName))
		return "";
	if (isHiddenElement(element)) return "";
	if (element.tagName === "IMG") return element.getAttribute("alt") ?? "";
	const label = element.getAttribute("aria-label");
	if (label) return label;
	return [...element.childNodes].map(contentText).join(" ");
}
