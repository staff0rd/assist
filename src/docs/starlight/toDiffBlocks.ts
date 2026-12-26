import type { DiffBlock } from "./diffBlocks";
import { toBlock } from "./toBlock";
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

export function toDiffBlocks(
	root: MdastNode,
	source: string,
): DiffBlock<DiffUnit>[] {
	const nodes = (root.children ?? []).filter((node) => !IGNORED.has(node.type));
	return toDiffUnits(nodes).map((unit) => toBlock(unit, source));
}
