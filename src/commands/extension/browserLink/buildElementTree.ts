import { SKIPPED_TAGS } from "./contentText";
import type { RefMap } from "./createRefMap";
import {
	MAX_TREE_LINES,
	pushTreeLine,
	type TreeWalk as Walk,
	walkText,
} from "./pushTreeLine";
import { elementRole } from "./elementRole";
import { INTERACTIVE_ROLES, NAME_FROM_CONTENT_ROLES } from "./constants";
import { isHiddenElement } from "./isHiddenElement";

const LEAF_TAGS = new Set(["svg", "textarea", "iframe"]);
import { elementLine } from "./elementLine";
import { childNodesOf } from "./childNodesOf";

function walkNode(walk: Walk, node: Node, depth: number, named: boolean): void {
	if (walk.truncated) return;
	if (node.nodeType === 3 && !walk.interactive && !named)
		walkText(walk, node, depth);
	if (node.nodeType !== 1) return;
	const element = node as Element;
	if (SKIPPED_TAGS.has(element.tagName) || isHiddenElement(element)) return;
	const role = elementRole(element);
	const emit = role && (!walk.interactive || INTERACTIVE_ROLES.has(role));
	if (emit) pushTreeLine(walk, depth, elementLine(walk.refs, element, role));
	if (LEAF_TAGS.has(element.localName)) return;
	const childDepth = emit && !walk.interactive ? depth + 1 : depth;
	const childNamed = named || (!!role && NAME_FROM_CONTENT_ROLES.has(role));
	for (const child of childNodesOf(element))
		walkNode(walk, child, childDepth, childNamed);
}

export function buildElementTree(
	root: Element,
	refs: RefMap,
	{ interactive = false }: { interactive?: boolean } = {},
): string {
	const walk: Walk = { refs, interactive, lines: [], truncated: false };
	walkNode(walk, root, 0, false);
	if (walk.truncated)
		walk.lines.push(
			`… stopped at ${MAX_TREE_LINES} lines; use --interactive to narrow it`,
		);
	if (walk.lines.length === 0)
		return interactive ? "no interactive elements" : "empty page";
	return walk.lines.join("\n");
}
