import { childUnits } from "./childUnits";
import { containerOf } from "./containerOf";
import type { DiffBlock } from "./diffBlocks";
import { htmlShape } from "./htmlShape";
import { keyOf } from "./keyOf";
import { rewordableOf } from "./rewordableOf";
import type { DiffUnit } from "./toDiffUnits";
import { unitText } from "./unitText";

export function toBlock(unit: DiffUnit, source: string): DiffBlock<DiffUnit> {
	const key = keyOf(unit, source);
	const units = childUnits(unit);
	const children = units?.map((child) => toBlock(child, source));
	const all = unitText(unit);
	if (unit.kind !== "node") {
		if (!children) {
			const rewordable = htmlShape(unit, source);
			return { key, node: unit, rewordable, text: { all, opening: all } };
		}
		const container = `html:${unit.kind === "element" ? unit.open.part.text : ""}`;
		const text = { all: key, opening: key };
		return { key, node: unit, container, text, children };
	}
	const isItem = unit.node.type === "listItem";
	const opening = isItem ? (children?.[0]?.text?.all ?? "") : all;
	return {
		key,
		node: unit,
		container: containerOf(unit.node),
		rewordable: rewordableOf(unit.node),
		text: { all, opening },
		children,
	};
}
