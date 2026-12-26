import { applyEdit, type DiffVisitorContext, type NodeEdit } from "./applyEdit";
import { applyHtmlEdits } from "./applyHtmlEdits";
import type { MdastNode } from "./toDiffBlocks";
import type { HtmlUnit, NodeUnit } from "./toDiffUnits";

/** Collects what to do to each block, so a block is only written to once. */
export function blockEdits() {
	const nodeEdits = new Map<MdastNode, NodeEdit>();
	const htmlEdits = new Map<HtmlUnit, NodeEdit>();
	return {
		editOf(leaf: NodeUnit | HtmlUnit): NodeEdit {
			const edits: Map<MdastNode | HtmlUnit, NodeEdit> =
				leaf.kind === "node" ? nodeEdits : htmlEdits;
			const key = leaf.kind === "node" ? leaf.node : leaf;
			const edit = edits.get(key) ?? { before: [], after: [] };
			edits.set(key, edit);
			return edit;
		},
		apply(ctx: DiffVisitorContext) {
			for (const [node, edit] of nodeEdits) applyEdit(node, edit, ctx);
			applyHtmlEdits(htmlEdits, ctx);
		},
	};
}
