import { mapOutsideCodeSpans } from "./mapOutsideCodeSpans";

export function escapeCriterionText(text: string): string {
	return mapOutsideCodeSpans(text, (prose) =>
		prose.replaceAll("<", String.raw`\<`),
	);
}
