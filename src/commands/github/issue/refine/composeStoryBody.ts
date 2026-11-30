import { acceptanceSectionSlice } from "../../../sessions/web/ui/acceptanceSectionSlice";
import { narrativeLine } from "./narrativeLine";
import type { RefineStory } from "./refineStoriesSchema";

const NARRATIVE_START = /^\s*[*_]*As an?\b/i;
const NARRATIVE_CONTINUATION = /^\s*[*_]*(I want|so that)\b/i;

function replaceNarrative(lines: string[], narrative: string): string[] {
	const start = lines.findIndex((line) => NARRATIVE_START.test(line));
	if (start === -1)
		return lines.join("").trim() === ""
			? [narrative]
			: [narrative, "", ...lines];
	let end = start + 1;
	while (end < lines.length && NARRATIVE_CONTINUATION.test(lines[end]))
		end += 1;
	return [...lines.slice(0, start), narrative, ...lines.slice(end)];
}

function replaceCriteria(body: string, criteria: string[]): string {
	const list = criteria.map((text, i) => `${i + 1}. ${text}`);
	const slice = acceptanceSectionSlice(body);
	if (!slice)
		return `${body.trimEnd()}\n\n## Acceptance criteria\n\n${list.join("\n")}\n`;
	const before =
		slice.lines.length === 0 ? [...slice.before, ""] : slice.before;
	return [...before, ...list, ...slice.after].join("\n");
}

export function composeStoryBody(
	body: string,
	story: Pick<RefineStory, "narrative" | "criteria">,
): string {
	const lines = replaceNarrative(
		body.replaceAll("\r\n", "\n").split("\n"),
		narrativeLine(story.narrative),
	);
	return replaceCriteria(lines.join("\n"), story.criteria);
}
