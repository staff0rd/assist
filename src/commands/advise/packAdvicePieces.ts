import type { AdvicePiece } from "./AdvicePiece";
import { utf8Bytes } from "./utf8Bytes";

type PackedPart = { start: number; text: string };

function opening(piece: AdvicePiece): string {
	if (piece.text.startsWith(`## ${piece.section}\n`)) return piece.text;
	return `## ${piece.section} (continued)\n\n${piece.lead}${piece.text}`;
}

export function packAdvicePieces(
	sections: AdvicePiece[][],
	maxBytes: number,
): PackedPart[] {
	const parts: PackedPart[] = [];
	for (const pieces of sections)
		for (const [index, piece] of pieces.entries()) {
			const part = parts.at(-1);
			const added = index === 0 ? `\n\n${piece.text}` : piece.text;
			if (part && utf8Bytes(part.text + added) <= maxBytes) part.text += added;
			else parts.push({ start: piece.start, text: opening(piece) });
		}
	return parts;
}
