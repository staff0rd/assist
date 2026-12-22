import { utf8Bytes } from "./utf8Bytes";

const separators = [/(?<=\n)/, /(?<= )/, /(?:)/u];

export function splitToFit(
	text: string,
	maxBytes: number,
	level = 0,
): string[] {
	const separator = separators[level];
	if (!separator || utf8Bytes(text) <= maxBytes) return [text];
	return text
		.split(separator)
		.flatMap((piece) => splitToFit(piece, maxBytes, level + 1));
}
