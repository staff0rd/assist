import { SKIPPED_TAGS } from "./contentText";
import { pushTreeLine, type TreeWalk as Walk, walkText } from "./pushTreeLine";
import { elementRole } from "./elementRole";
import { INTERACTIVE_ROLES, NAME_FROM_CONTENT_ROLES } from "./constants";
import { embeddedFrameId } from "./embeddedFrameId";
import { isHiddenElement } from "./isHiddenElement";
import { elementLine } from "./elementLine";
import { childNodesOf } from "./childNodesOf";

const LEAF_TAGS = new Set(["svg", "textarea", "iframe"]);

function noteFrame(walk: Walk, element: Element, depth: number): void {
	const frameId = embeddedFrameId(element);
	if (frameId !== undefined && !walk.truncated)
		walk.frames.push({ frameId, line: walk.lines.length, depth });
}

export function walkNode(
	walk: Walk,
	node: Node,
	depth: number,
	named: boolean,
): void {
	if (walk.truncated) return;
	if (node.nodeType === 3 && !walk.interactive && !named)
		walkText(walk, node, depth);
	if (node.nodeType !== 1) return;
	const element = node as Element;
	if (SKIPPED_TAGS.has(element.tagName) || isHiddenElement(element)) return;
	const role = elementRole(element);
	const emit = role && (!walk.interactive || INTERACTIVE_ROLES.has(role));
	if (emit) pushTreeLine(walk, depth, elementLine(walk.refs, element, role));
	const childDepth = emit && !walk.interactive ? depth + 1 : depth;
	if (element.localName === "iframe") noteFrame(walk, element, childDepth);
	if (LEAF_TAGS.has(element.localName)) return;
	const childNamed = named || (!!role && NAME_FROM_CONTENT_ROLES.has(role));
	for (const child of childNodesOf(element))
		walkNode(walk, child, childDepth, childNamed);
}
