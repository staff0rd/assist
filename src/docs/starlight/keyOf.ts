import { normalizeLines, sourceOf } from "./sourceOf";
import type { DiffUnit } from "./toDiffUnits";

const LIST_MARKER = /^\s*(?:[-*+]|\d+[.)])\s+/;

export function keyOf(unit: DiffUnit, source: string): string {
	if (unit.kind === "node") {
		const text = sourceOf(unit.node, source);
		return unit.node.type === "listItem" ? text.replace(LIST_MARKER, "") : text;
	}
	if (unit.kind === "html") return normalizeLines(unit.part.text.trim());
	return [unit.open, ...unit.children, unit.close]
		.map((child) => keyOf(child, source))
		.join("\n");
}
