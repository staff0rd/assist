import type { MdastNode } from "./toDiffBlocks";
import { type DiffUnit, toDiffUnits } from "./toDiffUnits";

const NESTED = new Set([
	"list",
	"listItem",
	"blockquote",
	"containerDirective",
]);

const asUnit = (node: MdastNode): DiffUnit => ({ kind: "node", node });

/** What a changed block is compared by, or nothing when it is compared whole. */
export function childUnits(unit: DiffUnit): DiffUnit[] | undefined {
	if (unit.kind === "html") return undefined;
	if (unit.kind === "element")
		return unit.children.some((child) => child.kind === "element")
			? unit.children
			: undefined;
	const { node, tight = false } = unit;
	const children = node.children ?? [];
	if (node.type === "table") return children.map(asUnit);
	if (!NESTED.has(node.type)) return undefined;
	if (node.type === "list") {
		const loose = node.spread || children.some((item) => item.spread);
		return children.map((item) => ({
			kind: "node",
			node: item,
			tight: !loose,
		}));
	}
	const units = toDiffUnits(children);
	if (node.type !== "listItem") return units;
	return units.map((child) =>
		child.kind === "node" && child.node.type === "paragraph"
			? { ...child, item: { node, tight } }
			: child,
	);
}
