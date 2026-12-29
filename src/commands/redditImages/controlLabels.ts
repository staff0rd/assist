import type { DefaultTreeAdapterMap } from "parse5";
import { attr } from "./hidden";

export function controlLabels(
	node: DefaultTreeAdapterMap["element"],
	text: string,
): string[] {
	const role = attr(node, "role");
	if (
		!["button", "a", "input", "label"].includes(node.tagName) &&
		role !== "button" &&
		role !== "checkbox"
	)
		return [];
	const labels = [text, attr(node, "aria-label") ?? ""];
	if (["button", "submit"].includes(attr(node, "type") ?? ""))
		labels.push(attr(node, "value") ?? "");
	return labels;
}
