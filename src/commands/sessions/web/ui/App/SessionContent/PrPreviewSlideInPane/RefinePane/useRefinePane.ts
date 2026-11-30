import { useEffect, useMemo, useState } from "react";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { firstUnpushed } from "./firstUnpushed";
import { fixActionsFor } from "./fixActionsFor";
import { parseRefinePreview } from "./parseRefinePreview";
import { useApplyRefineUpdates } from "./useApplyRefineUpdates";
import { verdictActionFor } from "./verdictActionFor";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { saveRefineDraft } from "./saveRefineDraft";
import { toStoryDraft } from "./toStoryDraft";
import { useRefineEvents } from "./useRefineEvents";
import { useRefinePush } from "./useRefinePush";

export function useRefinePane(
	preview: PrPreview,
	node: string | undefined,
	sessionId?: string,
) {
	const initial = useMemo(
		() => parseRefinePreview(preview.body).stories.map(toStoryDraft),
		[preview.body],
	);
	const [stories, setStories] = useState(initial);
	const [current, setCurrent] = useState(() => firstUnpushed(initial));
	const push = useRefinePush(stories, setStories, node);
	const events = useRefineEvents(sessionId);
	useEffect(() => stories.forEach(saveRefineDraft), [stories]);
	useApplyRefineUpdates(preview.refineUpdates, setStories);

	const story = stories[current] as RefineStoryDraft | undefined;
	const change = (next: RefineStoryDraft) =>
		setStories((prev) => prev.map((s, i) => (i === current ? next : s)));

	const verdict = verdictActionFor(story, change, events.send);
	const fix = fixActionsFor(story, change, events.send);

	const edited = (target: RefineStoryDraft, changes: string[]) =>
		void events.send({
			kind: "edit",
			repo: target.repo,
			number: target.number,
			changes,
		});

	return {
		stories,
		current,
		story,
		push,
		lastEvent: events.last,
		verdict,
		fix,
		edited,
		select: (index: number) => {
			setCurrent(index);
			push.setError(null);
		},
		change,
	};
}
