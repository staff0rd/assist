import { htmlTokens } from "./htmlTokens";
import type { MdastNode } from "./toDiffBlocks";
import type { DiffUnit } from "./toDiffUnits";

const HIDDEN = /<(svg|script|style)\b[\s\S]*?<\/\1>/gi;

function visibleText(node: MdastNode): string {
	if (node.type === "html") return "";
	const between = node.type === "tableRow" ? " " : "";
	return node.value ?? (node.children ?? []).map(visibleText).join(between);
}

/** The words a reader sees in a block, without any HTML tags. */
export function unitText(unit: DiffUnit): string {
	if (unit.kind === "node") return visibleText(unit.node);
	if (unit.kind === "element") return unit.children.map(unitText).join(" ");
	return htmlTokens(unit.part.text.replace(HIDDEN, " "))
		.filter(({ kind }) => kind === "text")
		.map(({ text }) => text)
		.join(" ");
}
