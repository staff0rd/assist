import {
	docsDiffClasses,
	isClassable,
	renderDiffBlock,
	withClass,
} from "./renderDiffBlock";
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
	if (className) ctx.setProperty(node, "data", withClass(node.data, className));
	if (children) ctx.setProperty(node, "children", children);
	// oxlint-disable-next-line unicorn/prefer-modern-dom-apis -- a markdown visitor, not the DOM
	if (before.length > 0) ctx.insertBefore(node, before);
	if (after.length > 0) ctx.insertAfter(node, after);
}
