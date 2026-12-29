import type { DefaultTreeAdapterMap } from "parse5";

type Element = DefaultTreeAdapterMap["element"];

export function hidden(node: Element) {
	return (
		[
			"script",
			"style",
			"template",
			"noscript",
			"shreddit-post",
			"shreddit-ad-post",
		].includes(node.tagName) ||
		attr(node, "hidden") !== undefined ||
		attr(node, "aria-hidden") === "true" ||
		/(display\s*:\s*none|visibility\s*:\s*hidden)/i.test(
			attr(node, "style") ?? "",
		)
	);
}

export function attr(node: Element, name: string) {
	return node.attrs.find((a) => a.name === name)?.value;
}
