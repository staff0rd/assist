import type { DiffVisitorContext, NodeEdit } from "./applyEdit";
import type { BlockDiff } from "./diffBlocks";
import { markHtml } from "./markHtml";
import { markProse } from "./markProse";
import { proseTokens } from "./proseTokens";
import type { DiffUnit, HtmlUnit, NodeUnit } from "./toDiffUnits";
import { wordPairs } from "./wordPairs";

type RewordedPair = BlockDiff<DiffUnit>["reworded"][number];

const PROSE = new Set(["paragraph", "heading", "tableCell"]);

function markedUnit(unit: DiffUnit): NodeUnit | HtmlUnit {
	if (unit.kind === "element") return unit.open;
	if (unit.kind === "html" || !unit.item?.tight) return unit;
	return { kind: "node", node: unit.item.node };
}

export function editReworded(
	reworded: RewordedPair[],
	head: string,
	{ source }: DiffVisitorContext,
	editOf: (unit: NodeUnit | HtmlUnit) => NodeEdit,
): void {
	const markWords = ({ was, now }: RewordedPair): boolean => {
		if (was.kind === "html" && now.kind === "html") {
			const html = markHtml(was.part.text, now.part.text);
			if (html) editOf(now).html = html;
			return !!html;
		}
		if (was.kind !== "node" || now.kind !== "node") return false;
		if (!PROSE.has(now.node.type)) return false;
		const children = markProse(
			proseTokens(was.node.children ?? [], head),
			proseTokens(now.node.children ?? [], source),
		);
		if (children) editOf(now).children = children;
		return !!children;
	};
	for (const pair of reworded) {
		const marked = wordPairs(pair).filter(markWords);
		if (marked.length > 0) editOf(markedUnit(pair.now)).mark = "reworded";
	}
}
