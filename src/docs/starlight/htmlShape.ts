import { htmlParts } from "./htmlParts";
import { keyOf } from "./keyOf";
import { rewordableOf } from "./rewordableOf";
import type { DiffUnit } from "./toDiffUnits";

/** Everything in a piece of HTML but its words. Only two that share it can have
 * their words compared. */
export function htmlShape(unit: DiffUnit, source: string): string {
	if (unit.kind === "node")
		return rewordableOf(unit.node) ?? keyOf(unit, source);
	if (unit.kind === "element")
		return [
			unit.open.part.text,
			...unit.children.map((child) => htmlShape(child, source)),
		].join("\n");
	return htmlParts(unit.part.text)
		.map((part) => {
			if (part.kind === "markup") return part.html;
			return part.blank ? "" : "text";
		})
		.join("");
}
