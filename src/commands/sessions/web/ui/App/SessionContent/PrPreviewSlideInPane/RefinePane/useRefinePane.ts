import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { eventStory } from "./eventStory";
import { fixActionsFor } from "./fixActionsFor";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { useApplyRefineUpdates } from "./useApplyRefineUpdates";
import { useInitialRefinePane } from "./useInitialRefinePane";
import { useRefineEvents } from "./useRefineEvents";
import { useRefinePaneState } from "./useRefinePaneState";
import { useRefinePush } from "./useRefinePush";
import { useRefineRequest } from "./useRefineRequest";
import { useRefineStructure } from "./useRefineStructure";
import { useSaveRefinePane } from "./useSaveRefinePane";
import { verdictActionFor } from "./verdictActionFor";

export function useRefinePane(
	preview: PrPreview,
	node: string | undefined,
	sessionId?: string,
) {
	const initial = useInitialRefinePane(preview.body);
	const { request, ...requestState } = useRefineRequest(node);
	const events = useRefineEvents(sessionId);
	const state = useRefinePaneState(initial, request, events.send);
	const { stories, setStories, current } = state;
	const structure = useRefineStructure(state);
	const push = useRefinePush({
		stories,
		setStories,
		request,
		epic: state.epic,
		onCreated: structure.created,
	});
	useSaveRefinePane(initial.key, stories, state.savedOrder);
	useApplyRefineUpdates(preview.refineUpdates, setStories);

	const story = stories[current] as RefineStoryDraft | undefined;
	const change = (next: RefineStoryDraft) =>
		setStories((prev) => prev.map((s) => (s.id === next.id ? next : s)));

	return {
		epic: state.epic,
		stories,
		current,
		story,
		push: { ...push, ...requestState },
		structure,
		lastEvent: events.last,
		verdict: verdictActionFor(story, change, events.send),
		fix: fixActionsFor(story, change, events.send),
		edited: (target: RefineStoryDraft, changes: string[]) =>
			void events.send({ kind: "edit", ...eventStory(target), changes }),
		select: (index: number) => {
			state.setCurrent(index);
			requestState.setError(null);
		},
		change,
	};
}
