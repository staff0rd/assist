import { formatKey } from "./formatKey";
import type { ProseLayer, ProsePiece } from "./nestProse";
import type { ProseToken } from "./proseTokens";
import type { MdastNode } from "./toDiffBlocks";

function formatLayer(format: MdastNode): ProseLayer {
	const { type, url, title, identifier, label, referenceType, data } = format;
	return {
		key: formatKey(format),
		wrap: (children) => ({
			type,
			url,
			title,
			identifier,
			label,
			referenceType,
			data,
			children,
		}),
	};
}

export function toPiece({ path, content }: ProseToken): ProsePiece {
	return { layers: path.map(formatLayer), content };
}
