import type { BodyLine } from "./bodyLines";

export function joinBodyLines(lines: BodyLine[]): string {
	return lines.map((line) => line.text + line.eol).join("");
}
