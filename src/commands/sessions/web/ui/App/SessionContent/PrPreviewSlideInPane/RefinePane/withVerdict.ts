import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function withVerdict(
	story: RefineStoryDraft,
	text: string,
	verdict: RefineVerdict | null,
): RefineStoryDraft {
	const { [text]: _previous, ...rest } = story.verdicts;
	return {
		...story,
		verdicts: verdict ? { ...rest, [text]: verdict } : rest,
	};
}
