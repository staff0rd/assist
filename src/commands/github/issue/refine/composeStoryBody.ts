import type { RefineStory } from "./refineStoriesSchema";
import { spliceCriteria } from "./spliceCriteria";
import { spliceNarrative } from "./spliceNarrative";

export function composeStoryBody(
	body: string,
	story: Pick<RefineStory, "narrative" | "criteria">,
): string {
	const eol = body.includes("\r\n") ? "\r\n" : "\n";
	return spliceCriteria(
		spliceNarrative(body, story.narrative, eol),
		story.criteria,
		eol,
	);
}
