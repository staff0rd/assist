import type { DiffVisitorContext } from "./applyEdit";
import { blockEdits } from "./blockEdits";
import type { BlockDiff } from "./diffBlocks";
import { editReworded } from "./editReworded";
import { renderRemovedUnit } from "./renderRemovedUnit";
import type { MdastNode } from "./toDiffBlocks";
import type { DiffUnit } from "./toDiffUnits";

type HeadContext = { declared: Set<string>; head: string };

type Leaf = Exclude<DiffUnit, { kind: "element" }>;

const firstLeaf = (unit: DiffUnit): Leaf =>
	unit.kind === "element" ? unit.open : unit;
const lastLeaf = (unit: DiffUnit): Leaf =>
	unit.kind === "element" ? unit.close : unit;

const isHeader = (unit: DiffUnit) =>
	unit.kind === "node" && unit.header === true;

export function applyBlockDiff(
	root: MdastNode,
	diff: BlockDiff<DiffUnit>,
	{ declared, head }: HeadContext,
	ctx: DiffVisitorContext,
): void {
	const { editOf, apply } = blockEdits();
	for (const unit of diff.added) {
		const edit = editOf(firstLeaf(unit));
		edit.mark = "added";
		if (unit.kind === "node" && unit.item) edit.wrapped = true;
	}
	editReworded(diff.reworded, head, ctx, editOf);
	for (const removed of diff.removed) {
		const content = removed.nodes.flatMap((unit) =>
			renderRemovedUnit(unit, declared),
		);
		if (removed.before && isHeader(removed.before))
			editOf(lastLeaf(removed.before)).after.unshift(...content);
		else if (removed.before)
			editOf(firstLeaf(removed.before)).before.push(...content);
		else if (removed.after)
			editOf(lastLeaf(removed.after)).after.push(...content);
		else if (removed.parent?.kind === "element")
			editOf(removed.parent.close).before.push(...content);
		else if (removed.parent?.kind === "node")
			ctx.appendChild(removed.parent.node, content);
		else ctx.appendChild(root, content);
	}
	apply(ctx);
}
