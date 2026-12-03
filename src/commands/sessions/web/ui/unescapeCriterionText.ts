import { mapOutsideCodeSpans } from "./mapOutsideCodeSpans";

export function unescapeCriterionText(text: string): string {
	return mapOutsideCodeSpans(text, (prose) =>
		prose.replaceAll(String.raw`\<`, "<").replaceAll(String.raw`\>`, ">"),
	);
}
