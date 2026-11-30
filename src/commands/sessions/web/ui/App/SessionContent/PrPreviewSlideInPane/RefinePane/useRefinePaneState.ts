import { useState } from "react";
import { firstUnpushed } from "./firstUnpushed";
import type { RefinePaneState } from "./RefinePaneState";
import type { useInitialRefinePane } from "./useInitialRefinePane";

export function useRefinePaneState(
	initial: ReturnType<typeof useInitialRefinePane>,
	request: RefinePaneState["request"],
	send: RefinePaneState["send"],
): RefinePaneState {
	const [stories, setStories] = useState(initial.stories);
	const [savedOrder, setSavedOrder] = useState(initial.savedOrder);
	const [current, setCurrent] = useState(() => firstUnpushed(initial.stories));
	return {
		stories,
		setStories,
		current,
		setCurrent,
		savedOrder,
		setSavedOrder,
		epic: initial.epic,
		request,
		send,
	};
}
