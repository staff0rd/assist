import type { MdastNode } from "./toDiffBlocks";

/** Fields that differ between two reads of the same block. */
const PER_READ = new Set(["position", "_id", "_resolver"]);

export function normalizeLines(text: string): string {
	return text
		.split("\n")
		.map((line) => line.trimEnd())
		.join("\n");
}

export function sourceOf(node: MdastNode, source: string): string {
	const start = node.position?.start.offset;
	const end = node.position?.end.offset;
	return normalizeLines(
		start === undefined || end === undefined
			? JSON.stringify(node, (key, value) =>
					PER_READ.has(key) ? undefined : value,
				)
			: source.slice(start, end),
	);
}
