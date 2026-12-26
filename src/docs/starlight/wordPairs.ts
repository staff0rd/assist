import type { BlockDiff } from "./diffBlocks";
import type { DiffUnit } from "./toDiffUnits";

type RewordedPair = BlockDiff<DiffUnit>["reworded"][number];

function partsOf(unit: DiffUnit): DiffUnit[] {
	if (unit.kind === "element") return unit.children;
	if (unit.kind === "html" || unit.node.type !== "tableRow") return [unit];
	return (unit.node.children ?? []).map((node) => ({ kind: "node", node }));
}

/** The parts of two reworded blocks that hold their words, side by side: the
 * cells of a row, or the contents of an HTML element. */
export function wordPairs({ was, now }: RewordedPair): RewordedPair[] {
	const before = partsOf(was);
	return partsOf(now).map((part, i) => ({ was: before[i], now: part }));
}
