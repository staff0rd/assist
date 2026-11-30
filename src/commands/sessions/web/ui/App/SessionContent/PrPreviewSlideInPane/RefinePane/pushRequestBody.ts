import type { RefinePreview } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { toRefineStory } from "./toRefineStory";

export function pushRequestBody(
	story: RefineStoryDraft,
	epic: RefinePreview["epic"],
	preview: boolean,
): unknown {
	const { number, ...rest } = toRefineStory(story);
	if (number > 0)
		return { story: { number, ...rest }, openedBody: story.openedBody };
	return { story: rest, ...(epic ? { epic } : {}), preview };
}
