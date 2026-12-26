import { formatKey } from "./formatKey";
import type { ProseLayer, ProsePiece } from "./nestProse";
import type { ProseToken } from "./proseTokens";
import type { MdastNode } from "./toDiffBlocks";
import { toPiece } from "./toPiece";

function sharedFormats(a: MdastNode[], b: MdastNode[]): number {
	const differs = a.findIndex(
		(format, i) => !b[i] || formatKey(format) !== formatKey(b[i]),
	);
	return differs === -1 ? a.length : differs;
}

/** Marks a run of words, inside whatever formatting all of it shares with the
 * unchanged text next to it. */
export function markedPieces(
	run: ProseToken[],
	beside: (ProseToken | undefined)[],
	mark: ProseLayer,
): ProsePiece[] {
	const depth = Math.max(
		...beside.map((token) =>
			Math.min(
				...run.map(({ path }) => sharedFormats(path, token?.path ?? [])),
			),
		),
	);
	return run.map((token) => {
		const { layers, content } = toPiece(token);
		return {
			layers: [...layers.slice(0, depth), mark, ...layers.slice(depth)],
			content,
		};
	});
}
