import type { DiffComment } from "../../../formatDiffComment";
import { locateQuoteLines } from "../../../locateQuoteLines";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storyCommentText } from "./storyCommentText";

export function refineCommentFrom(
	story: RefineStoryDraft,
	quote: string,
	note: string,
): DiffComment {
	const at = locateQuoteLines(storyCommentText(story), quote);
	return {
		path: `Refine pane, ${story.repo}#${story.number} "${story.title}"`,
		startLine: at?.start ?? 1,
		endLine: at?.end ?? 1,
		quote,
		note: `Comment on this story in the open refine pane (reply to it; the pane stays open and nothing is pushed until the user approves a push): ${note}`,
	};
}
