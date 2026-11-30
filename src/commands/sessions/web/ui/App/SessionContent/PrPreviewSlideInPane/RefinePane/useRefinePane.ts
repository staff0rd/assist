import { useEffect, useMemo, useState } from "react";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { firstUnpushed } from "./firstUnpushed";
import { parseRefinePreview } from "./parseRefinePreview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { saveRefineDraft } from "./saveRefineDraft";
import { toStoryDraft } from "./toStoryDraft";
import { useRefinePush } from "./useRefinePush";

export function useRefinePane(preview: PrPreview, node: string | undefined) {
	const initial = useMemo(
		() => parseRefinePreview(preview.body).stories.map(toStoryDraft),
		[preview.body],
	);
	const [stories, setStories] = useState(initial);
	const [current, setCurrent] = useState(() => firstUnpushed(initial));
	const push = useRefinePush(stories, setStories, node);
	useEffect(() => stories.forEach(saveRefineDraft), [stories]);

	return {
		stories,
		current,
		story: stories[current] as RefineStoryDraft | undefined,
		push,
		select: (index: number) => {
			setCurrent(index);
			push.setError(null);
		},
		change: (next: RefineStoryDraft) =>
			setStories((prev) => prev.map((s, i) => (i === current ? next : s))),
	};
}
