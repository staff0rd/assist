import type { DiffVisitorContext, NodeEdit } from "./applyEdit";
import type { BlockDiff } from "./diffBlocks";
import { markProse } from "./markProse";
import { proseTokens } from "./proseTokens";
import type { DiffUnit, NodeUnit } from "./toDiffUnits";

const markedUnit = (unit: NodeUnit): NodeUnit =>
	unit.item?.tight ? { kind: "node", node: unit.item.node } : unit;

export function editReworded(
	reworded: BlockDiff<DiffUnit>["reworded"],
	head: string,
	{ source }: DiffVisitorContext,
	editOf: (unit: NodeUnit) => NodeEdit,
): void {
	for (const { was, now } of reworded) {
		if (was.kind !== "node" || now.kind !== "node") continue;
		const children = markProse(
			proseTokens(was.node.children ?? [], head),
			proseTokens(now.node.children ?? [], source),
		);
		if (!children) continue;
		editOf(now).children = children;
		editOf(markedUnit(now)).mark = "reworded";
	}
}
