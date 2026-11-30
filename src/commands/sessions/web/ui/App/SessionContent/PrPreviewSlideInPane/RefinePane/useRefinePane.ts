import { useMemo, useState } from "react";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { firstUnpushed } from "./firstUnpushed";
import { parseRefinePreview } from "./parseRefinePreview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { toStoryDraft } from "./toStoryDraft";
import { useRefinePush } from "./useRefinePush";

export function useRefinePane(preview: PrPreview, node: string | undefined) {
	const initial = useMemo(
		() => parseRefinePreview(preview.body).stories.map(toStoryDraft),
		[preview.body],
	);
	const [stories, setStories] = useState(initial);
	const [current, setCurrent] = useState(() => firstUnpushed(initial));
	const pushState = useRefinePush(setStories, node);
	const story = stories[current] as RefineStoryDraft | undefined;

	return {
		stories,
		current,
		story,
		pushing: pushState.pushing,
		error: pushState.error,
		select: (index: number) => {
			setCurrent(index);
			pushState.setError(null);
		},
		change: (next: RefineStoryDraft) =>
			setStories((prev) => prev.map((s, i) => (i === current ? next : s))),
		push: () => (story ? pushState.push(current, story) : Promise.resolve()),
	};
}
