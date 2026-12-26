import {
	docsDiffClasses,
	isClassable,
	renderDiffBlock,
	withClass,
} from "./renderDiffBlock";
import { rowMark } from "./rowMark";
import type { MdastNode } from "./toDiffBlocks";

export type DiffVisitorContext = {
	source: string;
	setProperty(node: MdastNode, key: "data", value: MdastNode["data"]): void;
	setProperty(node: MdastNode, key: "children", value: MdastNode[]): void;
	replaceNode(node: MdastNode, replacement: MdastNode[]): void;
	insertBefore(node: MdastNode, content: MdastNode[]): void;
	insertAfter(node: MdastNode, content: MdastNode[]): void;
	appendChild(node: MdastNode, content: MdastNode[]): void;
	prependChild(node: MdastNode, content: MdastNode[]): void;
};

export type NodeEdit = {
	before: MdastNode[];
	after: MdastNode[];
	mark?: "added" | "reworded";
	/** Marks the block on an element around it rather than on its own. */
	wrapped?: boolean;
	children?: MdastNode[];
	/** Takes the place of a piece of raw HTML. */
	html?: string;
};

export function applyEdit(
	node: MdastNode,
	{ before, after, mark, wrapped = !isClassable(node), children }: NodeEdit,
	ctx: DiffVisitorContext,
): void {
	const className = mark && docsDiffClasses[mark];
	if (className && wrapped) {
		ctx.replaceNode(node, [
			...before,
			...renderDiffBlock(node, className, true),
			...after,
		]);
		return;
	}
	// why: replacing a node with itself drops the properties set on it
	if (children) ctx.setProperty(node, "children", children);
	if (className && node.type === "tableRow") {
		const [cell] = node.children ?? [];
		if (cell) ctx.prependChild(cell, [rowMark(className)]);
	} else if (className)
		ctx.setProperty(node, "data", withClass(node.data, className));
	// oxlint-disable-next-line unicorn/prefer-modern-dom-apis -- a markdown visitor, not the DOM
	if (before.length > 0) ctx.insertBefore(node, before);
	if (after.length > 0) ctx.insertAfter(node, after);
}
