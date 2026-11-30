import { refineApiPaths } from "../../../../../../../github/issue/refine/refineApiPaths";
import { eventStory } from "./eventStory";
import type { RefinePaneState } from "./RefinePaneState";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function useRefineRemoval(state: RefinePaneState) {
	const { stories, current, epic } = state;

	const setRemoval = (
		target: RefineStoryDraft,
		removal: RefineStoryDraft["removal"],
	) =>
		state.setStories((prev) =>
			prev.map((story) =>
				story.id === target.id ? { ...story, removal } : story,
			),
		);

	const drop = (target: RefineStoryDraft) => {
		const index = stories.findIndex((story) => story.id === target.id);
		state.setStories((prev) => prev.filter((story) => story.id !== target.id));
		const last = stories.length - 2;
		state.setCurrent(
			Math.max(0, Math.min(current > index ? current - 1 : current, last)),
		);
		state.send({ kind: "story", ...eventStory(target), action: "dropped" });
	};

	const remove = (target: RefineStoryDraft) => {
		if (target.number === 0) return drop(target);
		setRemoval(target, "to-close");
		state.send({ kind: "story", ...eventStory(target), action: "to-close" });
	};

	const keep = (target: RefineStoryDraft) => {
		setRemoval(target, null);
		state.send({ kind: "story", ...eventStory(target), action: "kept" });
	};

	const close = async (target: RefineStoryDraft) => {
		const { repo, number } = target;
		const result = await state.request(refineApiPaths.close, {
			repo,
			number,
			...(epic ? { epic } : {}),
		});
		if (!result) return;
		setRemoval(target, "closed");
		state.setSavedOrder((prev) => prev.filter((id) => id !== target.id));
		state.send({ kind: "story", ...eventStory(target), action: "closed" });
	};

	return { remove, keep, close };
}
