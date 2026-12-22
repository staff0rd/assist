import type { AdvicePiece } from "./AdvicePiece";
import type { AdviceSection } from "./AdviceSection";
import { splitToFit } from "./splitToFit";

const ruleStart = /(?<=\n)(?=- \*\*)/;
const ruleTitle = /^- \*\*.+?\*\*/;

function bodyPieces(body: string, maxBytes: number) {
	return body.split(ruleStart).flatMap((block) => {
		const title = ruleTitle.exec(block)?.[0];
		return splitToFit(block, maxBytes).map((text, index) => ({
			text,
			lead: title && index > 0 ? `${title} (continued) — ` : "",
		}));
	});
}

export function advicePieces(
	{ title, text }: AdviceSection,
	start: number,
	maxBytes: number,
): AdvicePiece[] {
	const heading = `## ${title}\n\n`;
	const [first, ...rest] = bodyPieces(text.slice(heading.length), maxBytes);
	let offset = start;
	return [{ text: `${heading}${first?.text ?? ""}`, lead: "" }, ...rest].map(
		(piece) => {
			const placed = { ...piece, section: title, start: offset };
			offset += piece.text.length;
			return placed;
		},
	);
}
