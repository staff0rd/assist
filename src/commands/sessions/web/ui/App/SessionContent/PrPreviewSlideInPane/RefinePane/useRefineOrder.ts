import { refineApiPaths } from "../../../../../../../github/issue/refine/refineApiPaths";
import { eventStory } from "./eventStory";
import { moveStory } from "./moveStory";
import { onGitHubOrder } from "./onGitHubOrder";
import type { RefinePaneState } from "./RefinePaneState";

function followMove(current: number, index: number, target: number) {
	if (current === index) return target;
	return current === target ? index : current;
}

export function useRefineOrder(state: RefinePaneState) {
	const { stories, current, savedOrder, epic } = state;
	const order = onGitHubOrder(stories);
	const unsaved =
		epic !== undefined && order.join("\n") !== savedOrder.join("\n");

	const moveBy = (index: number, offset: -1 | 1) => {
		const next = moveStory(stories, index, offset);
		if (next === stories) return;
		state.setStories(next);
		state.setCurrent(followMove(current, index, index + offset));
		state.send({ kind: "order", stories: next.map(eventStory), saved: false });
	};

	const save = async () => {
		if (!epic) return;
		const onGitHub = stories.filter((story) => order.includes(story.id));
		const result = await state.request(refineApiPaths.order, {
			epic,
			stories: onGitHub.map(({ repo, number }) => ({ repo, number })),
		});
		if (!result) return;
		state.setSavedOrder(order);
		state.send({
			kind: "order",
			stories: onGitHub.map(eventStory),
			saved: true,
		});
	};

	return { unsaved, moveBy, save };
}
