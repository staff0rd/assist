import type { MdastNode } from "./toDiffBlocks";

/** Writes nodes read by `inlineHtmlNodes`, and the word marks put around them,
 * back to HTML. */
export function inlineToHtml(nodes: MdastNode[]): string {
	return nodes
		.map(({ value, children = [], data, identifier, label }) => {
			if (value !== undefined) return value;
			const inner = inlineToHtml(children);
			if (!data?.hName) return `${identifier}${inner}${label}`;
			const { className } = data.hProperties as { className: string[] };
			return `<${data.hName} class="${className.join(" ")}">${inner}</${data.hName}>`;
		})
		.join("");
}
