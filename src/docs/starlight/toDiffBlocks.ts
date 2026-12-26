import { childUnits } from "./childUnits";
import { containerOf } from "./containerOf";
import type { DiffBlock } from "./diffBlocks";
import { keyOf } from "./keyOf";
import { nodeText } from "./nodeText";
import { rewordableOf } from "./rewordableOf";
import { type DiffUnit, toDiffUnits } from "./toDiffUnits";

type Point = { offset?: number };

export type MdastNode = {
	type: string;
	name?: string;
	value?: string;
	url?: string;
	title?: string | null;
	identifier?: string;
	label?: string | null;
	referenceType?: string;
	depth?: number;
	ordered?: boolean | null;
	spread?: boolean | null;
	checked?: boolean | null;
	attributes?: Record<string, string | null | undefined> | null;
	data?: Record<string, unknown>;
	position?: { start: Point; end: Point };
	children?: MdastNode[];
};

const IGNORED = new Set(["yaml", "toml", "definition"]);

function toBlock(unit: DiffUnit, source: string): DiffBlock<DiffUnit> {
	const key = keyOf(unit, source);
	const units = childUnits(unit);
	const children = units?.map((child) => toBlock(child, source));
	if (unit.kind !== "node") {
		if (!children) return { key, node: unit };
		const container = `html:${unit.kind === "element" ? unit.open.part.text : ""}`;
		const text = { all: key, opening: key };
		return { key, node: unit, container, text, children };
	}
	const all = nodeText(unit.node);
	const isItem = unit.node.type === "listItem";
	const opening = isItem ? (children?.[0]?.text?.all ?? "") : all;
	return {
		key,
		node: unit,
		container: containerOf(unit.node),
		rewordable: rewordableOf(unit.node),
		text: { all, opening },
		children,
	};
}

export function toDiffBlocks(
	root: MdastNode,
	source: string,
): DiffBlock<DiffUnit>[] {
	const nodes = (root.children ?? []).filter((node) => !IGNORED.has(node.type));
	return toDiffUnits(nodes).map((unit) => toBlock(unit, source));
}
